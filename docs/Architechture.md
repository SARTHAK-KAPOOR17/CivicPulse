# Architechture.md

CivicPulse is an event-driven civic complaint platform. The API saves a complaint and publishes an event; all slow work (LLM, dedup, routing, escalation) runs in Kafka consumers.

## Components

| Component | Folder | Runs as | Job |
| --- | --- | --- | --- |
| Client | `client/` | React + Vite (Cloudflare Pages) | Complaint form, map, my complaints, officer dashboard, public scoreboard |
| API | `api/` | Express + Socket.io server | Auth, complaint CRUD, uploads, publishes `complaint.created`, hosts websockets |
| Classifier worker | `workers/classifier/` | Kafka consumer | LLM category/severity/department, fallback to keywords |
| Dedup worker | `workers/dedup/` | Kafka consumer | Redis GEO + similarity check, merges duplicates |
| Router worker | `workers/router/` | Kafka consumer | Assigns department + officer, sets SLA deadline |
| SLA escalator | `workers/sla/` | Interval loop (60 s) | Escalates overdue complaints |
| Notifier worker | `workers/notifier/` | Kafka consumer | Writes notifications, emits to Socket.io via Redis emitter |
| Shared lib | `shared/` | Imported package | Kafka client, event schemas, logger, Prisma client, Redis client |
| Infra | `infra/` | Docker Compose | Postgres, Mongo, Redis, Kafka (Redpanda), Prometheus, Grafana |

## Folder structure

```
civicpulse/
  client/            React app
  api/
    src/
      routes/        auth, complaints, departments, stats
      middleware/    auth, rateLimit, validate, error
      services/      complaintService, uploadService
      realtime/      socket.js (Socket.io + Redis adapter)
      metrics.js     prom-client
      index.js
  workers/
    classifier/  dedup/  router/  sla/  notifier/
  shared/
    events/          zod schemas + topic names
    kafka.js  redis.js  prisma.js  mongo.js  logger.js
  prisma/schema.prisma
  infra/docker-compose.yml  prometheus.yml  grafana/
  docs/              all these .md files
  .github/workflows/ci.yml
```

## Data stores

| Store | Holds | Why |
| --- | --- | --- |
| PostgreSQL (Prisma) | users, departments, complaints, assignments, audit_log, notifications | Transactions, joins, status history |
| MongoDB | raw LLM responses, prompt versions, media metadata | Schema-less, read by ID only |
| Redis | GEO index, SLA sorted set, rate limits, idempotency keys, dashboard cache, Socket.io adapter | Fast, TTL-based, shared across processes |
| Kafka | complaint lifecycle events | Decoupling, retries, replay, multiple consumers per event |
| Cloudflare R2 | complaint photos | Cheap object storage, signed URLs |

## Kafka topics

| Topic | Producer | Consumers (group) |
| --- | --- | --- |
| `complaint.created` | API | classifier |
| `complaint.classified` | classifier | dedup |
| `complaint.deduped` | dedup (only if NOT merged) | router |
| `complaint.assigned` | router | notifier |
| `complaint.escalated` | sla | notifier |
| `complaint.resolved` | API (officer action) | notifier |
| `complaint.dlq` | any consumer after max retries | none (inspected manually / admin page) |

Message key = `complaintId` (keeps one complaint's events in order). 3 partitions per topic locally.

## Redis keys

| Key | Type | Used by |
| --- | --- | --- |
| `geo:complaints:<category>` | GEO | dedup |
| `geo:meta:<complaintId>` | string, TTL 7 d | dedup (createdAt for window check) |
| `sla:deadlines` | sorted set, score = deadline ms | router (add), sla (poll), API (remove on resolve) |
| `rl:create:<userId>` | counter, TTL 600 s | API rate limit |
| `idem:<consumerGroup>:<eventId>` | string, TTL 7 d | all consumers |
| `cache:stats:<deptId|all>` | string JSON, TTL 60 s | API stats |

## Ports (local)
Local host ports (shifted: other projects on this machine hold the defaults): client 5173 · api 4000 (conflicts with faultline-api, resolve on Day 2) · postgres 5433 · mongo 27018 · redis 6381 · kafka 19092 · redpanda-console 8081 · prometheus 9090 · grafana 3001 · worker metrics 9101–9105
