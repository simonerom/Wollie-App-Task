"""Exercise the Task package and its public SDK integration with temporary data."""
from pathlib import Path
import unittest

from wollie_sdk import Invalid
from wollie_sdk.mini import digest, pack, verify
from wollie_sdk.records import RecordLab, record_fixture

ROOT = Path(__file__).parent


class TaskRecordsTest(unittest.TestCase):
    def setUp(self):
        self.raw = pack(ROOT)

    def start(self, fixture=None, **options):
        lab = RecordLab(self.raw, approved_digest=digest(self.raw),
                        accept_unverified=True, fixture=fixture, **options)
        self.addCleanup(lab.close)
        return lab

    def test_self_contained_model(self):
        package = verify(self.raw, None)
        manifest = package["manifest"]
        self.assertEqual(manifest["contract"], "mini/records-v1")
        self.assertEqual(manifest["id"], "task")
        self.assertEqual(set(manifest["writes"]), {"create", "edit", "move", "comment"})
        self.assertEqual(set(manifest["model"]["states"]),
                         {"todo", "doing", "waiting", "blocked", "review", "done", "cancelled"})
        self.assertEqual(set(manifest["model"]["priorities"]),
                         {"low", "normal", "high", "urgent", "critical"})
        self.assertEqual(set(manifest["reads"]), {"records", "detail"})
        self.assertLessEqual(len(self.raw) + 128, 32768)

    def test_confirm_cancel_stale_and_replay(self):
        lab = self.start()
        folder = {"title": "Project folder", "priority": "high", "due": "2030-10-12"}
        new = lab.prepare("create", folder)
        self.assertFalse(lab.read("records", {})["items"])
        row = lab.confirm(new["token"], new["digest"])["record"]
        with self.assertRaises(Invalid):
            lab.confirm(new["token"], new["digest"])
        self.assertEqual(len(lab.read("records", {})["items"]), 1)

        def propose(action, **values):
            return lab.prepare(action, values, row["id"], row["revision"])

        def submit(action, **values):
            nonlocal row
            proposal = propose(action, **values)
            row = lab.confirm(proposal["token"], proposal["digest"])["record"]

        cancelled = propose("edit", title="Discarded")
        lab.cancel(cancelled["token"], cancelled["digest"])
        with self.assertRaises(Invalid):
            lab.confirm(cancelled["token"], cancelled["digest"])
        self.assertEqual(lab.read("detail", {"record": row["id"]}), row)
        old = propose("move", state="done")
        submit("edit", title="New project", due="", priority="critical", details="Create a testing plan")
        with self.assertRaises(Invalid):
            lab.confirm(old["token"], old["digest"])
        submit("move", state="blocked")
        with self.assertRaises(Invalid):
            propose("move", state="done")
        submit("comment", text="Review requested")
        submit("move", state="doing")
        submit("move", state="review")
        submit("move", state="done")
        self.assertFalse(lab.read("records", {"open_only": True})["items"])
        submit("move", state="todo")
        self.assertEqual(row["title"], "New project")
        self.assertEqual(row["due"], "")
        self.assertEqual(row["revision"], 8)
        self.assertEqual(len(row["history"]), row["revision"])
        self.assertIn("Review requested", [item["body"] for item in row["history"]])

    def test_expired_review_leaves_no_task(self):
        now = 100
        lab = self.start(clock=lambda: now)
        proposal = lab.prepare("create", {"title": "Closed session", "priority": "low"})
        now = proposal["expires"]
        with self.assertRaises(Invalid):
            lab.confirm(proposal["token"], proposal["digest"])
        self.assertEqual(lab.read("records", {})["items"], [])

    def test_sample_board(self):
        fixture = record_fixture(ROOT)
        lab = self.start(fixture)
        client = lab.bind(lab.principal)
        page = client.read("board", connection="personal", state="all", query="?", offset="0")
        self.assertEqual(len(page["items"]), len(fixture["records"]))
        for row in page["items"]:
            self.assertEqual(row["next"], client.manifest["model"]["states"][row["state"]]["next"])
            self.assertTrue(row["revision"] > 0)
        with self.assertRaises(Invalid):
            client.read("comment", connection="personal", text="Cannot write through a read")

    def test_paged_search_and_history(self):
        fixture = {"records": [
            {"title": f"Lesson {i}", "details": "Preparation", "priority": "normal",
             "moves": ["waiting"], "comments": [str(n) for n in range(22)] if i == 30 else []}
            for i in range(31)
        ]}
        lab = self.start(fixture)
        client = lab.bind(lab.principal)

        def board(offset):
            return client.read("board", connection="personal", state="waiting",
                               query="?Preparation", offset=str(offset))

        first, last = board(0), board(30)
        self.assertTrue(first["more"])
        self.assertFalse(last["more"])
        items = first["items"] + last["items"]
        self.assertEqual(len({t["id"] for t in items}), 31)
        selected = next(row["id"] for row in items if row["title"] == "Lesson 30")

        def detail(offset):
            return client.read("detail", connection="personal", record=selected, offset=str(offset))

        newest, older = detail(0), detail(20)
        self.assertTrue(newest["more"])
        self.assertFalse(older["more"])
        self.assertEqual(newest["next"], ["doing", "review", "todo", "cancelled"])
        self.assertEqual([row["revision"] for row in newest["history"] + older["history"]],
                         list(range(24, 0, -1)))
        with self.assertRaises(Invalid):
            detail(-1)


if __name__ == "__main__":
    unittest.main()
