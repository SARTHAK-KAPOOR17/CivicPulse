# Checklist.md

Do ONE day at a time. Each item lists the files to touch and how to verify. Tick `[x]` when verified, then update `Hangover.md` and `DIFFS.md`.

## Phase 1: Core app

### Day 1: Repo + infra
- [x] Monorepo folders as in `Architechture.md`; root `package.json` with npm workspaces (`client`, `api`, `workers/*`, `shared`)
- [x] `infra/docker-compose.yml`: postgres, mongo, redis, redpanda (kafka), redpanda-console
- [x] `prisma/schema.prisma` from `MODELS.md`; first migration
- [x] `prisma/seed.js`: 5 departments (Public Works, Sanitation, Electricity, Water, Campus Facilities) with categories and slaHours; 1 admin, 2 officers per dept, 2 citizens
- [x] `shared/`: logger.js, prisma.js, redis.js, mongo.js, kafka.js (connect only), env.js (Zod-validated env)
- [x] `.env.example` from `ENV.template.md`, `.gitignore`
- **Verify (done):** `docker compose up -d` healthy; `npx prisma migrate dev` + seed works; `node shared/healthcheck.js` connects to all 4 stores.

### Day 2: Auth
- [x] `api/src/index.js` Express app, error middleware, `/health`
- [x] Register, login, refresh, logout, `/me` (bcrypt, JWT access 15 min, refresh 7 d httpOnly cookie)
- [x] `middleware/auth.js` with `requireRole(...roles)`
- [x] `middleware/validate.js` (Zod)
- **Verify (done):** Postman/curl: register → login → `/me` works; officer route returns 403 for citizen.

### Day 3: Complaint API
- [x] `POST /uploads/presign` (R2, 5 MB, image types)
- [x] `POST /complaints`, `GET /complaints/mine`, `GET /complaints/:id`, `PATCH /complaints/:id/status`
- [x] `shared/status.js` transition rules; audit row on every change (Prisma transaction)
- **Verify (done):** create complaint → audit row exists; invalid transition returns 409.

### Day 4: Citizen UI
- [ ] Vite + React + Tailwind + React Router; auth pages; axios with refresh interceptor
- [ ] Complaint form: title, description, Leaflet map pin (default: current location), photo upload
- [ ] My complaints list + detail page with audit timeline
- **Verify:** full create flow in browser with photo visible on detail page.

### Day 5: Officer dashboard + rate limit
- [ ] `GET /departments/:id/queue` with filters; officer dashboard page with status buttons
- [ ] Redis rate limit on `POST /complaints` (5 per 10 min, fails open)
- **Verify:** officer changes status, citizen sees it after refresh; 6th complaint in 10 min returns 429.

## Phase 2: Event pipeline

### Day 6: Kafka producer + topics
- [ ] `shared/events/`: topic names + Zod schemas for every event in `MODELS.md`
- [ ] `shared/kafka.js`: `publish(topic, event)`, `createConsumer(group, topics, handler)` with manual commit
- [ ] Topic creation script `infra/create-topics.js` (3 partitions)
- [ ] API publishes `complaint.created` (rollback row if publish fails)
- **Verify:** event visible in Redpanda console with key = complaintId.

### Day 7: Router + temporary classifier
- [ ] `workers/classifier/` with keyword-only classification (`keywords.json`) → publishes `complaint.classified`
- [ ] `workers/dedup/` pass-through (publishes `complaint.deduped`) – real logic on day 13
- [ ] `workers/router/`: least-loaded officer, assignment, status ASSIGNED, publishes `complaint.assigned`
- **Verify:** new complaint reaches ASSIGNED within seconds; audit shows each step.

### Day 8: Reliability
- [ ] Idempotency in `createConsumer` (`idem:` keys, see `Flow.md`)
- [ ] Retry 1 s / 4 s / 10 s, then publish to `complaint.dlq`
- [ ] `GET /admin/dlq`
- **Verify:** throw an error in router → event lands in DLQ after 3 tries; replaying same event twice creates only one assignment; kill router mid-run, restart, nothing lost.

### Day 9: SLA escalator
- [ ] Router ZADDs deadline; API ZREMs on resolve
- [ ] `workers/sla/` 60 s loop → escalate, audit, publish `complaint.escalated`, reschedule
- **Verify:** set a dept slaHours to tiny value (use env `SLA_TEST_MINUTES`) → complaint escalates.

### Day 10: Realtime
- [ ] Socket.io in API with Redis adapter; auth on connect; rooms `user:<id>`, `dept:<id>`
- [ ] `workers/notifier/`: notifications table + Redis emitter
- [ ] Client: live status on detail page, toast on officer dashboard
- **Verify:** two browsers (citizen + officer) update live without refresh.

## Phase 3: AI layer

### Day 11: LLM classifier
- [ ] `shared/llm.js` (provider switch via env), classify prompt v1 stored in Mongo `prompts`
- [ ] Zod-validate output; save every call to `llm_outputs`
- **Verify:** 10 sample complaints classified sensibly; raw outputs in Mongo.

### Day 12: Fallback + prompt versioning
- [ ] 10 s timeout, 1 retry, then keyword fallback; `classifiedBy` set
- [ ] Load active prompt from Mongo (cache 5 min)
- **Verify:** wrong API key → complaints still routed with `FALLBACK`.

### Day 13: Dedup
- [ ] Real dedup worker per `Flow.md` step 4
- [ ] Parent shows upvotes and linked duplicates in UI
- **Verify:** two complaints 30 m apart about same pothole → second becomes MERGED; a garbage complaint at same spot is NOT merged.

### Day 14: Hindi voice
- [ ] Client mic recorder (MediaRecorder) → `POST /complaints/transcribe` (Whisper) → text fills description for review
- **Verify:** Hindi voice note produces editable Hindi text and classifies correctly.

## Phase 4: Ship and measure

### Day 15: Public pages
- [ ] `GET /stats/public` (cached 60 s), `GET /map`
- [ ] Scoreboard page: open vs resolved per dept, avg resolution time, escalations; public map
- **Verify:** numbers match DB queries.

### Day 16: Tests
- [ ] Vitest unit: status transitions, keyword classifier, LLM output parser, router officer pick
- [ ] Supertest integration: auth + complaint routes against test DB
- **Verify:** `npm test` green.

### Day 17: CI/CD + deploy
- [ ] `.github/workflows/ci.yml`: install, lint, test, build images, push to GHCR, deploy over SSH
- [ ] `infra/docker-compose.prod.yml`; client on Cloudflare Pages
- **Verify:** push to main → live site updates.

### Day 18: Monitoring
- [ ] prom-client in API and workers: http latency histogram, events processed/failed, LLM latency, DLQ count
- [ ] Prometheus + Grafana dashboard JSON in `infra/grafana/`
- **Verify:** dashboard shows live data while creating complaints.

### Day 19: Load test
- [ ] `loadtest/create.js` (k6): ramp to 500 complaints/min for 3 min
- [ ] Record throughput, p95, consumer lag in README; fix slowest path
- **Verify:** numbers written in `README.md` > Results.

### Day 20: README + pilot
- [ ] README: problem, architecture image, features, setup, results, demo GIF
- [ ] Share with 10–20 students; log issues in `Bugs.md`
- **Verify:** fresh clone + `docker compose up` works from README alone.
