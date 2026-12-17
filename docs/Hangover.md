# Hangover.md

Session handover. READ THIS FIRST every session. Update it at the end of every session (overwrite "Current state" and "Next task"; keep it short).

## Current state
- Date: 17 Dec 2026
- Phase: 1 (Core app)
- Last completed checklist item: Day 2 (auth), verified with curl: register/login/me/refresh/logout, 403 for citizen on officer route
- Repo: GitHub `SARTHAK-KAPOOR17/CivicPulse`, branch `main`, docs in `docs/`
- What runs right now: docker stack (see Day 1). API: `npm start -w api` (port 4100)
- Seed logins: `admin@civicpulse.test`, `<dept>.officer1@civicpulse.test`, `citizen1@civicpulse.test`; password in `prisma/seed.js`

## Next task
Checklist.md > Day 3: Complaint API (needs R2 creds for presign; without them, build + test the rest and ask Sarthak).

## Files relevant to the next task
- `docs/MODELS.md` (API table, Status enum), `docs/Flow.md` (state machine)
- `api/src/middleware/*`, `api/src/index.js`, `shared/prisma.js`

## Open questions for Sarthak
- LLM provider: Gemini or Groq? (default: Groq)
- Deploy target: VPS or Railway? (decide by Day 17)

## Known issues
See `Bugs.md` (B1, B2 fixed).

## Session end template (copy, fill, replace the sections above)
```
Date:
Phase / Day:
Completed:
Files changed:
How verified:
Next task:
Blockers / questions:
```
