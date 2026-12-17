# Flow.md

## Complaint lifecycle (status state machine)

```
NEW ──classifier──► CLASSIFIED ──dedup──► MERGED (end: duplicate of parentId)
                                   │
                                   └──► (not duplicate) ──router──► ASSIGNED
ASSIGNED ──officer──► IN_PROGRESS ──officer──► RESOLVED
ASSIGNED / IN_PROGRESS ──sla overdue──► escalated = true (status unchanged, escalationLevel + 1)
any open status ──officer/admin──► REJECTED (with reason)
```

Allowed transitions are enforced in one place: `shared/status.js`. Every transition writes `audit_log`.

## Happy path, step by step

1. **Client** uploads photo to R2 with a presigned URL (`POST /uploads/presign`), then `POST /complaints` with text, lat, lng, photoKey.
2. **API**: auth → rate limit → Zod validate → insert complaint (`NEW`) + audit row in one Prisma transaction → publish `complaint.created` → respond `201` with complaint.
3. **Classifier**: idempotency check → LLM (10 s timeout, 1 retry) → validate JSON with Zod → on failure use keyword fallback → save raw response to Mongo → update complaint (`CLASSIFIED`, category, severity, departmentId, summary, classifiedBy = llm|fallback) → publish `complaint.classified`.
4. **Dedup**: GEOSEARCH `geo:complaints:<category>` 100 m → filter last 7 days → for each candidate (max 3) ask LLM "same issue? yes/no" (fallback: text similarity > 0.6) →
   - duplicate: set `status = MERGED`, `parentId`, increment parent `upvotes`, audit, notify citizen. Stop.
   - not duplicate: GEOADD this complaint, publish `complaint.deduped`.
5. **Router**: pick officer in department with fewest open assignments → insert assignment → status `ASSIGNED` → ZADD `sla:deadlines` (now + department.slaHours) → publish `complaint.assigned`.
6. **Notifier**: insert notification rows → emit via Redis emitter to rooms `user:<citizenId>` and `dept:<departmentId>`.
7. **Officer** marks `IN_PROGRESS` / `RESOLVED` via API → audit → on resolve ZREM from `sla:deadlines`, publish `complaint.resolved`.
8. **SLA escalator** (every 60 s): ZRANGEBYSCORE `sla:deadlines` 0 now → for each: set `escalated = true`, `escalationLevel + 1`, audit, publish `complaint.escalated`, push new deadline (now + slaHours / 2).

## Idempotency (every consumer)

```
if SET idem:<group>:<eventId> 1 NX EX 604800 fails → already processed, commit offset, skip
try process
on error: DEL idem key, retry (1 s, 4 s, 10 s); after 3 failures → publish to complaint.dlq with error, commit offset
```

## Error paths

| Failure | Behaviour |
| --- | --- |
| LLM timeout / bad JSON | keyword fallback, `classifiedBy = fallback` |
| Kafka down at create | API returns 503, complaint row rolled back (publish inside try; on publish fail, delete row) |
| Consumer crashes mid-event | offset not committed → event redelivered → idempotency protects |
| Redis down | rate limit fails open (log warning); dedup skipped (treat as not duplicate) |
| Mongo down | skip raw-output save, log warning, continue |
| R2 upload fails | client shows error, complaint can be sent without photo |

## Voice flow
Browser records audio (webm) → `POST /complaints/transcribe` → API calls Whisper and returns the text → user reviews/edits it → normal `POST /complaints`.
This is the ONE exception to "API never calls the LLM" (D5): the user is waiting for the text before submitting. Timeout 20 s.
