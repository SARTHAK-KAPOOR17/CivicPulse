# Rollback.md

How to undo things safely. Prefer the smallest rollback that fixes the problem.

## Code
- Undo the last commit but keep changes: `git reset --soft HEAD~1`
- Undo a pushed commit: `git revert <sha>` (never force-push `main` after Day 1)
- Tag each finished phase: `git tag phase-1-done` etc. Go back: `git checkout -b fix phase-1-done`

## Database (Postgres / Prisma)
- Local: `npx prisma migrate reset` (drops data, re-runs migrations + seed)
- Bad migration not yet deployed: delete its folder in `prisma/migrations/`, fix schema, `prisma migrate dev`
- Production: never edit an applied migration. Write a new migration that reverses it. Take a dump before every deploy that has a migration:
  `docker exec <pg> pg_dump -U $POSTGRES_USER civicpulse > backup_$(date +%F).sql`
- Restore: `cat backup.sql | docker exec -i <pg> psql -U $POSTGRES_USER civicpulse`

## Kafka
- Bad events piling in DLQ: fix the consumer, then replay from `/admin/dlq` (stretch) or a script that republishes `originalEvent`.
- Consumer stuck on a poison message: it goes to DLQ after 3 retries automatically. If not, reset the group offset:
  `rpk group seek <group> --to end --topics <topic>` (skips messages; log what was skipped in `Bugs.md`).
- Full local reset: `docker compose down -v` (deletes ALL local data).

## Redis
- Clear one feature: `redis-cli --scan --pattern 'idem:*' | xargs redis-cli del`
- SLA set wrong: `DEL sla:deadlines`, then rebuild from open ASSIGNED/IN_PROGRESS complaints (script `scripts/rebuild-sla.js`).
- GEO index wrong: `DEL geo:complaints:*` keys, rebuild from Postgres (script `scripts/rebuild-geo.js`).

## LLM
- New prompt worse: set previous version `active: true` in Mongo `prompts`, new one `false`. Cache clears in 5 min.
- Provider down: set `LLM_PROVIDER=fallback` → keyword classifier only.

## Deploy
- CI deploy broke prod: on server `docker compose -f docker-compose.prod.yml pull` with previous image tag (`IMAGE_TAG=<previous sha>`) and `up -d`.
- Client (Cloudflare Pages): "Rollback to this deployment" on the previous build.
