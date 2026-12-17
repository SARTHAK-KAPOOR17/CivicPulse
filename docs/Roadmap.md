# Roadmap.md

Start: 18 Dec 2026 · Deadline: 11 Jan 2027 · 20 build days + 5 buffer days.

| Phase | Days | Dates (target) | Done when |
| --- | --- | --- | --- |
| 1. Core app | 1–5 | 18–22 Dec | Citizen can file a complaint with photo; officer sees and updates it; all in Docker |
| 2. Event pipeline | 6–10 | 23–27 Dec | Complaint flows through Kafka to assignment; retries, DLQ, idempotency, SLA escalation, live updates work |
| Buffer 1 | – | 28–29 Dec | Fix bugs from `Bugs.md` |
| 3. AI layer | 11–14 | 30 Dec–2 Jan | LLM classifier with fallback, dedup merges duplicates, Hindi voice input |
| 4. Ship and measure | 15–20 | 3–8 Jan | Public scoreboard, tests, CI/CD, deployed, Grafana, k6 numbers, README |
| Buffer 2 | – | 9–11 Jan | Pilot with 10–20 students, fix issues, final resume numbers |

## Milestones that must not slip
- 22 Dec: Phase 1 demo works end to end locally.
- 27 Dec: Kafka pipeline with DLQ demo (kill a worker, restart, nothing lost).
- 2 Jan: AI classify + dedup working.
- 6 Jan: Live URL.
- 11 Jan: Measured numbers in README and resume.

## Stretch (only if ahead of schedule)
- Email notifications (Resend)
- Officer mobile-friendly PWA
- Embedding-based dedup instead of LLM yes/no
- Admin page to replay DLQ events
