# Hangover.md

Session handover. READ THIS FIRST every session. Update it at the end of every session (overwrite "Current state" and "Next task"; keep it short).

## Current state
- Date: 17 Dec 2026
- Phase: 1 (Core app)
- Last completed checklist item: Day 3 (complaint API), verified with curl: create + audit row, 409 on invalid transition, 403 cross-dept/cross-user, presign with dummy R2 env. Real R2 upload NOT tested (no creds; bucket needs CORS for browser PUT)
- Repo: GitHub `SARTHAK-KAPOOR17/CivicPulse`, branch `main`, docs in `docs/`
- What runs right now: docker stack (see Day 1). API: `npm start -w api` (port 4100)
- Seed logins: `admin@civicpulse.test`, `<dept>.officer1@civicpulse.test`, `citizen1@civicpulse.test`; password in `prisma/seed.js`

## Next task
Checklist.md > Day 4: Citizen UI (client). Needs API_URL http://localhost:4100/api.

## Files relevant to the next task
- `docs/MODELS.md` (API table), `docs/Dependencies.md` (client section), `docs/ENV.template.md` (VITE vars)
- `api/src/routes/*`, `api/src/services/*` for response shapes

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
