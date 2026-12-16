# Task Board for Wollie

[![Install in Wollie](https://simonerom.github.io/Wollie-releases/install/badge.svg)](https://simonerom.github.io/Wollie-releases/install/#simonerom/Wollie-App-Task/0.3.0)

Install [Task 0.2.0](../README.md) first. Then install this viewer, choose the Task data source and confirm. It requires the mini/read-v1 preview client, a compatible server and HTTPS. It does not import, migrate or change your tasks.

This standalone package owns the board, list, title filter and activity dialog. Try it independently with the [preview SDK](https://github.com/simonerom/Wollie-SDK/blob/v0.3.0/MINI_LAB.md) and its pinned Node runtime.

    python -m pip install https://github.com/simonerom/Wollie-SDK/archive/refs/tags/v0.3.0.zip

    python -m wollie_sdk.mini_cli check .
    python -m wollie_sdk.mini_cli preview . --out preview.html

The host grants access to one specific user's existing workflow installation. Only the first 30 records and most recent 20 history items per detail are shown. Use the existing app to add or edit tasks and comments. The fixture contains synthetic examples. This preview does not replace the published workflow/v1 release.
