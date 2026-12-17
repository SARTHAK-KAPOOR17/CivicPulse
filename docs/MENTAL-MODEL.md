# MENTAL-MODEL.md

How to think about CivicPulse in one page. Read this when unsure where code belongs.

## One sentence
The API is a fast front door that writes a complaint and drops an event on Kafka; small single-purpose workers pick it up, each doing one step and publishing the next event.

## Think of it as an assembly line
```
API (intake) → [created] → Classifier → [classified] → Dedup → [deduped] → Router → [assigned] → Notifier
                                                                               ↑
                                                         SLA escalator → [escalated]
```
- Each worker owns ONE step and one output event.
- Workers never call each other directly. They only talk through Kafka.
- Postgres is the truth for current state; Kafka is the history of what happened; Redis is fast, disposable helper state that can be rebuilt from Postgres.

## Where does new code go?
| If the code... | Put it in |
| --- | --- |
| answers an HTTP request quickly | `api/src/routes` + `services` |
| is slow, calls the LLM, or can fail and retry | a worker |
| is needed by API and workers | `shared/` |
| defines an event or its shape | `shared/events/` + `MODELS.md` |
| decides if a status change is allowed | `shared/status.js` only |
| pushes something to a browser | emit via Redis emitter (worker) or Socket.io (API) |

## Invariants (must always be true)
1. Every complaint status change has an `audit_log` row.
2. A processed event never runs its side effects twice (idempotency key).
3. No event is lost: offsets commit after success; failures end in DLQ.
4. Every open ASSIGNED/IN_PROGRESS complaint has an entry in `sla:deadlines`; resolved ones don't.
5. The platform still routes complaints when the LLM is down.
6. Redis data can be rebuilt from Postgres at any time.

## Questions to ask before writing code
- Which step of the assembly line is this?
- What event comes in, what event goes out?
- What happens if this runs twice? If it crashes halfway?
- Which doc must change with it (`MODELS.md`, `ENV.template.md`, `Decissions.md`)?

## Glossary
- **Parent complaint:** the first report of an issue; duplicates point to it via `parentId`.
- **Escalation:** SLA passed without resolution; flag + level, status unchanged.
- **Fallback:** keyword-based classification used when the LLM fails.
- **DLQ:** `complaint.dlq`, where events go after 3 failed attempts.
