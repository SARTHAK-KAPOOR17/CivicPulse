# Decissions.md

Decisions already made. Do not reopen them without a new entry. Format: decision · why · consequence.

| # | Decision | Why | Consequence |
| --- | --- | --- | --- |
| D1 | JavaScript (ESM), no TypeScript | Faster to build in 25 days; Zod covers runtime validation | Keep JSDoc on shared functions |
| D2 | Kafka (Redpanda in local Docker) over BullMQ | Replayable log, several consumer groups per event, ordering per key; a key interview topic | Must handle offsets, retries, DLQ, idempotency |
| D3 | Postgres + Prisma for core data | Complaints need transactions and audit history | Migrations via `prisma migrate` only |
| D4 | MongoDB only for LLM outputs, prompts, media metadata | Shape changes often, read by ID; keeps big payloads out of Postgres | Never join Mongo data in hot paths |
| D5 | API never calls LLM | Keeps intake fast (<200 ms p95) and LLM failures isolated | Classification is async; UI shows "processing" |
| D6 | Message key = complaintId | Ordered events per complaint | Hot complaints can't skew much; fine at this scale |
| D7 | At-least-once delivery + idempotent consumers | Simpler than exactly-once; safe with idempotency keys | Every consumer checks `idem:` key first |
| D8 | Commit offset only after successful processing | No lost events on crash | Possible duplicates, handled by D7 |
| D9 | Retry 3 times with backoff (1 s, 4 s, 10 s) in-process, then DLQ | Simple, visible failures | DLQ events need an admin view |
| D10 | Keyword fallback classifier | Platform must route even when LLM is down | `keywords.json` maps words to categories |
| D11 | Dedup = Redis GEO 100 m + same category + 7 days, then LLM similarity yes/no | Geo alone merges different issues on one street | Merged complaint gets `parentId`, parent gets `upvotes + 1` |
| D12 | SLA deadlines in Redis sorted set, polled every 60 s | Survives worker restarts, O(log n) | Escalation precision ~1 min, acceptable |
| D13 | Socket.io with Redis adapter; workers use Redis emitter | Workers can push to clients without HTTP calls to API | API and workers share Redis |
| D14 | Photos to Cloudflare R2 via presigned URLs | API doesn't stream files | Client uploads directly, sends key to API |
| D15 | Gemini or Groq for text; Whisper (Groq) for Hindi voice | Free/cheap tiers, fast | Provider behind one `llm.js` interface |
| D16 | JWT access token (15 min) + refresh token (7 d, httpOnly cookie) | Standard, simple | Refresh route needed |
| D17 | Deploy: client on Cloudflare Pages, backend on a single VPS or Railway via Docker Compose | Kafka needs a long-running host | One `docker-compose.prod.yml` |
