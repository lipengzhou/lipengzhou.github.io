# DakaBox WebAPK task entry

A static, query-driven PWA entry used to test whether Chrome can mint separate WebAPKs for DakaBox tasks.

Example:

```text
https://lipengzhou.github.io/dakabox-entry/?task=attendance&name=假勤状态检查&description=读取并通知上下班状态
```

Supported query parameters:

- `task`: stable ASCII task identifier. Characters outside `a-z0-9._-` are removed.
- `name`: installed application name, up to 30 characters.
- `description`: installed application description, up to 100 characters.

The page creates a Web App Manifest in memory. Its manifest `id` is derived from `task`, while `name`, `description`, and `start_url` are derived from the query parameters.
