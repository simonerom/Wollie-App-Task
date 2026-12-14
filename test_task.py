import sqlite3
import unittest
from pathlib import Path
from wollie_sdk import DDL, Invalid, Workflow, decode


class TaskTest(unittest.TestCase):
    def test_review_and_reopen(self):
        conn = sqlite3.connect(":memory:")
        conn.row_factory = sqlite3.Row
        conn.executescript(DDL)
        flow = Workflow(decode(Path(__file__).with_name("app.json").read_bytes()),conn,1)
        item = flow.change("create", {"title":"Grade exams","priority":"high","due":"2030-10-28"})
        def update(action, **fields):
            nonlocal item
            item = flow.change(action, fields, item["id"], item["revision"])
        update("move", state="doing")
        update("comment", text="Waiting for the rubric")
        update("move", state="blocked")
        with self.assertRaises(Invalid):
            update("move", state="done")
        update("move", state="doing")
        update("move", state="review")
        update("move", state="done")
        self.assertFalse(flow.search(open_only=True)["items"])
        update("move", state="todo")
        update("edit", priority="urgent")
        self.assertEqual(flow.search(query="exam")["items"][0]["priority"], "urgent")
        self.assertEqual(item["history"][-3]["body"], "Waiting for the rubric")
        update("move", state="waiting")
        update("edit", priority="critical")
        self.assertEqual(flow.search(state="waiting")["items"][0]["priority"], "critical")
        update("move", state="review")
        self.assertIn("Waiting for the rubric", [e["body"] for e in item["history"]])
        conn.close()
