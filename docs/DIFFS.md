# DIFFS.md

Change log, newest first. One entry per session. Lets the next session know what changed without reading the code.

## Entry template
```
### YYYY-MM-DD · Day N · <short title>
- Files added: 
- Files changed: 
- Behaviour change: 
- Schema / event / env change: (also update MODELS.md / ENV.template.md)
- Commit(s): 
```

---

### 2026-12-17 · Day 3 · Complaint API
- Files added: shared/status.js, api/src/services/{uploadService,complaintService}.js, api/src/routes/{uploads,complaints}.js
- Files changed: api/src/index.js (mounts), api/package.json, docs
- Behaviour change: POST /api/uploads/presign (503 if R2 env unset; signed 5 MB cap), POST /api/complaints, GET /mine, GET /:id (with audits), PATCH /:id/status. Officers may set only IN_PROGRESS/RESOLVED/REJECTED, only for their own department (admin: any). Each change = one transaction with an audit row. photoKey must start with complaints/<userId>/.
- Not yet: Kafka publish (Day 6), rate limit (Day 5), SLA ZREM on resolve (Day 9). Complaints stay NEW until the workers exist (Day 7).
- Commit(s): day3

---

### 2026-12-17 · Day 2 · Auth
- Files added: api/src/index.js, routes/auth.js, middleware/{auth,validate,error}.js
- Files changed: api/package.json (deps + scripts), .env.example (API_PORT=4100, VITE urls), docs
- Behaviour change: /api/auth/{register,login,refresh,logout}, /api/me, /health. Register always creates CITIZEN. Refresh token is a stateless JWT in an httpOnly cookie (no server-side revocation: logout only clears the cookie). Temporary /api/officer/ping proves requireRole; remove when Day 5 officer routes land.
- Commit(s): day2

---

### 2026-12-17 · Day 1 · Repo + infra
- Files added: root package.json (workspaces), .gitignore, .env.example, infra/docker-compose.yml, prisma/schema.prisma + init migration + seed.js, shared/{env,logger,prisma,redis,mongo,kafka,healthcheck}.js, per-workspace package.json, CLAUDE.md
- Files changed: docs/MODELS.md (multi-line enums), docs/Dependencies.md (versions), docs/Architechture.md (ports), docs/Bugs.md
- Behaviour change: none (infra only). Seed users share dev password in prisma/seed.js.
- Env change: host ports shifted: postgres 5433, mongo 27018, redis 6381, kafka 19092 (.env.example updated)
- Commit(s): day1

---

### 2026-12-17 · Setup · Docs added
- Files added: `docs/` (Constraints, Architechture, Decissions, Flow, Hangover, Checklist, Bugs, Roadmap, Rollback, Dependencies, DIFFS, ENV.template, MODELS, MENTAL-MODEL)
- Behaviour change: none (no code yet)
- Notes: git repo re-initialised as SHA-1 so GitHub push works (see Bugs B0)
