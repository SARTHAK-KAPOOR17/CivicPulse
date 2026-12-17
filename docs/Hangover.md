# Hangover.md

Session handover. READ THIS FIRST every session. Update it at the end of every session (overwrite "Current state" and "Next task"; keep it short).

## Current state
- Date: 17 Dec 2026
- Phase: 1 (Core app)
- Last completed checklist item: Day 1 (repo + infra), verified: compose healthy, migrate + seed OK (5 depts, 13 users), `node shared/healthcheck.js` connects to all 4 stores
- Repo: GitHub `SARTHAK-KAPOOR17/CivicPulse`, branch `main`, docs in `docs/`
- What runs right now: `docker compose --env-file .env -f infra/docker-compose.yml up -d` (postgres 5433, mongo 27018, redis 6381, redpanda 19092, console 8081)
- Seed logins: `admin@civicpulse.test`, `<dept>.officer1@civicpulse.test`, `citizen1@civicpulse.test`; password in `prisma/seed.js`

## Next task
Checklist.md > Day 2: Auth. NOTE: port 4000 is held by another local container (faultline-api); set `API_PORT` to a free port (e.g. 4100) in `.env` and update `VITE_*` URLs.

## Files relevant to the next task
- `docs/MODELS.md` (API table), `docs/Constraints.md`, `docs/Decissions.md` (D16)
- `shared/env.js`, `shared/prisma.js`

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
