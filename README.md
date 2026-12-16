# Task for Wollie

[![Install in Wollie](https://simonerom.github.io/Wollie-releases/install/badge.svg)](https://simonerom.github.io/Wollie-releases/install/#simonerom/Wollie-App-Task/0.2.0)

Track private tasks from a Wollie app page or chat. Each task has a title, optional details, a deadline, priority, comments and a history of changes. The workflow supports seven states. To finish a blocked task, first resume work. Completed and cancelled tasks can be reopened.

## Install

The button opens Task 0.2.0 for review in Wollie build 193 or later. Look for **Verified by Wollie** before confirming. The link can also show an update if you have an older version.

If your browser stays on the installation page, choose **Open in Wollie**. To install manually on a compatible client and server, open **Apps → Discover → Install from GitHub**, enter `simonerom/Wollie-App-Task` and version `0.2.0`, then review the [signed release](https://github.com/simonerom/Wollie-App-Task/releases/tag/v0.2.0).

## Updating from 0.1.1

Version 0.2.0 adds **Waiting** for work that depends on a reply and **Critical** for the highest priority. Move a task from To do or In progress to Waiting. Resume it or send it for review once the reply arrives.

On a host and client with `workflow_updates_v1`, open the installed Task card and choose **Check GitHub for updates**. Review the version, publisher and changes, then confirm. All existing task IDs, comments and history are retained. The host keeps the previous package locally. To return to 0.1.1, move tasks out of Waiting and change any Critical priorities first. Rolling back keeps new tasks and comments too.

## Independent UI preview

[Task Board 0.3.0](mini/README.md) is an optional **read-only viewer** for an existing workflow. Install Task 0.2.0 first. Keep using Task for editing and comments. Version 0.2.0 remains the default release for existing clients. The viewer needs a client and server with mini/read-v1 and a secure connection.

[![Install Task Board in Wollie](https://simonerom.github.io/Wollie-releases/install/badge.svg)](https://simonerom.github.io/Wollie-releases/install/#simonerom/Wollie-App-Task/0.3.0)

Choose the Task workflow during review. Revoking the viewer keeps the original workflow and its records.

## Develop independently

With Python 3.11 or newer, run the following from this checkout.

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

## Data

Records belong to one person. The app package contains only declarative data. No access to files, mail, calendar, other apps or arbitrary network calls. Disabling the app retains its records. Deadlines are metadata. Ask Wollie separately for a reminder.
