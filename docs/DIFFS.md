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
