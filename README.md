# Task for Wollie

[![Install Task 0.4.0 in Wollie](https://simonerom.github.io/Wollie-releases/install/badge.svg)](https://simonerom.github.io/Wollie-releases/install/#simonerom/Wollie-App-Task/0.4.0)

**Task 0.4.0** is a standalone mini app with an Italian interface. Track priorities, deadlines, comments and changes. Use **Lista** for a compact list or **Bacheca** for a board. Choose the colored status on any row or card to move a task without opening its details. Only valid transitions are available. Wollie shows the proposed change for confirmation and keeps the original status if you cancel.

## Install Task 0.4.0

Use **Wollie build 196 or later** with a compatible Cloud or self-hosted server supporting `mini/records-v1` over HTTPS. The button above opens the [signed 0.4.0 release](https://github.com/simonerom/Wollie-App-Task/releases/tag/v0.4.0) for review. If the browser stays on the installation page, choose **Open in Wollie**. To install manually, open **Apps → Discover → Install from GitHub**, enter `simonerom/Wollie-App-Task` and select **0.4.0** explicitly. Check the version, **Verified by Wollie** badge and requested permissions before confirming.

Start empty or, when offered during review, copy your original Task workflow and its history into an empty archive. This is a one-time copy. Both archives stay available and later edits remain separate. Task 0.4.0 runs independently of the earlier workflow.

## Choose a version

| Version | Contract | Where to start |
| --- | --- | --- |
| [0.4.0](https://github.com/simonerom/Wollie-App-Task/releases/tag/v0.4.0) | `mini/records-v1` | [Preview the standalone app](#preview-the-standalone-app) |
| [0.3.0](https://github.com/simonerom/Wollie-App-Task/releases/tag/v0.3.0) | `mini/read-v1` | [Open the read-only viewer for legacy tasks](mini/README.md) |
| [0.2.0](https://github.com/simonerom/Wollie-App-Task/releases/tag/v0.2.0) | `workflow/v1` | [Install the original editable workflow](#original-workflow-020) |

## Preview the standalone app

Use Python 3.11+ and the [public Wollie SDK 0.4.0](https://github.com/simonerom/Wollie-SDK/blob/v0.4.0/RECORDS.md). The preview works without private source, a production account or Docker.

```sh
git clone --branch v0.4.0 https://github.com/simonerom/Wollie-App-Task.git
cd Wollie-App-Task
python3 -m venv .venv
. .venv/bin/activate
python -m pip install https://github.com/simonerom/Wollie-SDK/archive/refs/tags/v0.4.0.zip
python -m wollie_sdk.mini_cli check .
mkdir -p dist
python -m wollie_sdk.mini_cli preview . --out dist/preview.html
```

Open `dist/preview.html`. The preview contains fictional records. Changes exist only in this browser tab and disappear on reload. Choose **Nuova attività**, enter a title, then choose **Rivedi e crea**. Cancel once to verify the draft stays available. Confirm the next proposal and switch between **Bacheca** and **Lista**. Try changing status directly in the list. Open the title to edit details, change or remove a deadline, add a comment and browse the history. Completed and cancelled tasks can be reopened.

## How writes work

- [manifest.json](manifest.json) declares seven states, five priorities, two data reads and four possible changes. A task in the cancelled state retains its history. There is no delete operation.
- [backend.js](backend.js) reads one page at a time through the SDK. The board supports 30 records per page, search across titles and descriptions, and filtering by state. A detail page contains up to 20 changes.
- [index.html](index.html) asks Wollie to review changes with `Wollie.propose`. The host presents the actual values and controls the confirmation. Every edit, move and comment uses the record ID and current revision. A stale record or expired review needs a fresh proposal. If the result is uncertain, refresh and check the task before proposing again.
- [fixtures.json](fixtures.json) seeds the offline preview. It is excluded from the installation package. Keep real records, authorizations and secrets out of the source tree.

## Build a personal package

```sh
python -m wollie_sdk.mini_cli pack . --out dist/app.wollie
```

On a compatible device, open **Apps → Discover → Import a package** and paste the contents of the generated file. Check the requested data access and changes. A personal build is unsigned. Accept the warning only when you trust the source. Keep a distinct ID for your own app.

A local import has a different identity and a separate archive. Use the GitHub release above to access the optional copy from an earlier workflow.

## Test the app

The Python tests exercise approvals, cancellation, stale changes, replay prevention, expiry, state rules, pagination and compatibility with the earlier workflow. The read adapter tests use Docker and the SDK's pinned offline Node image.

```sh
docker pull node:22-bookworm-slim@sha256:bb1bfa8eeb0ecbb463fc52f1b689d147b73f53cc57ab6cf0d22eb27504e27070
python -m unittest -v
```

For the optional browser checks, generate the preview above, set `CHROME_BIN` to a local Chrome or Chromium executable and use Node 22+.

```sh
npm install --prefix dist/browser --no-save --ignore-scripts playwright-core@1.66.0
NODE_PATH="$PWD/dist/browser/node_modules" node test_ui.cjs
```

## Original workflow 0.2.0

[![Install in Wollie](https://simonerom.github.io/Wollie-releases/install/badge.svg)](https://simonerom.github.io/Wollie-releases/install/#simonerom/Wollie-App-Task/0.2.0)

Track private tasks from a Wollie app page or chat. Each task has a title, optional details, a deadline, priority, comments and a history of changes. The workflow supports seven states. To finish a blocked task, first resume work. Completed and cancelled tasks can be reopened.

### Install

The button in this section opens Task 0.2.0 for review in Wollie build 193 or later. Look for **Verified by Wollie** before confirming. The link can also show an update if you have an older version.

If your browser stays on the installation page, choose **Open in Wollie**. To install manually on a compatible client and server, open **Apps → Discover → Install from GitHub**, enter `simonerom/Wollie-App-Task` and version `0.2.0`, then review the [signed release](https://github.com/simonerom/Wollie-App-Task/releases/tag/v0.2.0).

### Updating from 0.1.1

Version 0.2.0 adds **Waiting** for work that depends on a reply and **Critical** for the highest priority. Move a task from To do or In progress to Waiting. Resume it or send it for review once the reply arrives.

On a host and client with `workflow_updates_v1`, open the installed Task card and choose **Check GitHub for updates**. Review the version, publisher and changes, then confirm. All existing task IDs, comments and history are retained. The host keeps the previous package locally. To return to 0.1.1, move tasks out of Waiting and change any Critical priorities first. Rolling back keeps new tasks and comments too.

### Task Board 0.3.0 viewer

[Task Board 0.3.0](mini/README.md) is an optional **read-only viewer** for an existing workflow. Install Task 0.2.0 first. Keep using Task for editing and comments. Version 0.2.0 remains the default release for existing clients. The viewer needs a client and server with mini/read-v1 and a secure connection.

[![Install Task Board in Wollie](https://simonerom.github.io/Wollie-releases/install/badge.svg)](https://simonerom.github.io/Wollie-releases/install/#simonerom/Wollie-App-Task/0.3.0)

Choose the Task workflow during review. Revoking the viewer keeps the original workflow and its records.

### Develop the original workflow

Use Python 3.11+ and the v0.2.0 checkout for this workflow example.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install https://github.com/simonerom/Wollie-SDK/archive/refs/tags/v0.2.0.zip
python -m unittest -v
python -m wollie_sdk check app.json
python -m wollie_sdk preview app.json create '{"title":"Prepare a lesson","priority":"high","due":"2030-05-10"}'
python -m wollie_sdk preview app.json list
```

To make your own app, edit `app.json` including repository, id and name, then follow the [SDK guide](https://github.com/simonerom/Wollie-SDK). Only the publisher can issue an official signature. A personal release needs no signature.

### Original workflow data

Records belong to one person. The app package contains only declarative data. No access to files, mail, calendar, other apps or arbitrary network calls. Disabling the app retains its records. Deadlines are metadata. Ask Wollie separately for a reminder.
