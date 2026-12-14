# Task for Wollie

Track private tasks from a Wollie app page or chat. Each task has a title, optional details, a deadline, priority, comments and a history of changes. The workflow supports six states. To finish a blocked task, first resume work. Completed and cancelled tasks can be reopened.

## Install

On a Wollie server and client supporting workflow/v1, open Apps → Discover → GitHub. Enter `simonerom/Wollie-App-Task` and `0.1.0`. Verify the publisher shown by Wollie. The signed release is [app.wollie](https://github.com/simonerom/Wollie-App-Task/releases/download/v0.1.0/app.wollie). This preview requires a compatible build. Older clients do not include the installer.

## Develop independently

With Python 3.11 or newer, run the following from this checkout.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install https://github.com/simonerom/Wollie-SDK/archive/refs/tags/v0.1.0.zip
python -m unittest -v
python -m wollie_sdk check app.json
python -m wollie_sdk preview app.json create '{"title":"Preparare la lezione","priority":"high","due":"2030-05-10"}'
python -m wollie_sdk preview app.json list
```

The example uses Italian labels. To make your own app, edit `app.json` including repository, id and name, then follow the [SDK guide](https://github.com/simonerom/Wollie-SDK). Only the publisher can issue an official signature. A personal release needs no signature.

## Data

Records belong to one person. The app package contains only declarative data. No access to files, mail, calendar, other apps or arbitrary network calls. Disabling the app retains its records. Deadlines are metadata. Ask Wollie separately for a reminder.
