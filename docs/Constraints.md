# Constraints.md

Hard rules for every session. If a task conflicts with a rule here, stop and ask.

## Scope
- Build ONLY the task named in `Checklist.md` for the current day. Do not start the next day's work.
- No native mobile app, no payments, no multi-city admin. Responsive web only.
- No new service, database, queue or framework beyond `Dependencies.md` without a new entry in `Decissions.md`.

## How to work (Karpathy-style)
- Read `Hangover.md` first, then only the files named in the task. Do NOT scan the whole repo.
- Before coding, state: the files you will touch, and how the task will be verified.
- Smallest change that works. No speculative abstractions, no "future-proofing".
- Surgical edits: don't reformat, rename or refactor code outside the task.
- If something is unclear, ask instead of guessing.
- After the task: update `Hangover.md`, `DIFFS.md`, `Checklist.md`, and `Bugs.md` if needed.

## Code rules
- Language: JavaScript (ES modules, Node 20+). No TypeScript.
- Validate every external input (HTTP body, Kafka message, LLM output) with Zod.
- All Kafka event shapes live in `shared/events/` and must match `MODELS.md`.
- Every consumer must be idempotent (see `Flow.md` > Idempotency).
- The API never calls the LLM. Only workers do.
- No secrets in code. Read everything from env vars listed in `ENV.template.md`.
- Every status change of a complaint writes a row to `audit_log`.
- Log with the shared logger (pino), never `console.log` in committed code.

## Limits
- LLM call timeout: 10 s, max 1 retry, then keyword fallback.
- Complaint creation rate limit: 5 per user per 10 minutes.
- Photo upload: max 5 MB, jpg/png/webp only.
- Dedup radius: 100 m, same category, last 7 days.

## Git
- One branch per checklist day: `dayN-<slug>` cut from up-to-date `main`. Open a PR to `main` with `Closes #<issue>` (issue numbers = day numbers). Merge the PR (no direct commits to `main` except doc-only process changes).
- One commit per checklist item, message: `dayN: <what>`.
- Never commit `.env`, `node_modules`, build output or uploads.
