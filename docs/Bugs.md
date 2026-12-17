# Bugs.md

Known bugs and their status. Check here before debugging; add every bug you find but don't fix in the current task.

| ID | Found (day) | Area | Description | Steps to reproduce | Status | Fixed in |
| --- | --- | --- | --- | --- | --- | --- |
| B0 | setup | git | Push failed: local repo was SHA-256, GitHub needs SHA-1 | `git push` → "does not support this repository's hash algorithm" | Fixed (re-init with `--object-format=sha1`) | setup |
| B1 | 1 | infra | Default host ports 5432/27017/6379/9092 already used by other local containers | `docker compose up` → "port is already allocated" | Fixed (remapped host ports in compose + .env) | Day 1 |
| B2 | 1 | docs | `MODELS.md` enums were one-line, invalid Prisma syntax | `prisma validate` | Fixed (multi-line enums in schema + MODELS.md) | Day 1 |

## Status values
Open · In progress · Fixed · Won't fix (with reason)

## Rules
- A bug found while doing a task: fix it only if it blocks the task; otherwise log it here.
- When fixed: set Status, add the commit/day in "Fixed in", and add a line to `DIFFS.md`.
