# MODELS.md

Source of truth for data shapes. Code must match this file; if code needs a change, update this file in the same commit.

## Prisma schema (Postgres)

```prisma
enum Role {
  CITIZEN
  OFFICER
  ADMIN
}
enum Status {
  NEW
  CLASSIFIED
  MERGED
  ASSIGNED
  IN_PROGRESS
  RESOLVED
  REJECTED
}
enum Category {
  ROAD
  GARBAGE
  WATER
  ELECTRICITY
  STREETLIGHT
  DRAINAGE
  SANITATION
  HOSTEL
  WIFI
  OTHER
}
enum ClassifiedBy {
  LLM
  FALLBACK
}

model User {
  id           String   @id @default(uuid())
  name         String
  email        String   @unique
  passwordHash String
  role         Role     @default(CITIZEN)
  departmentId String?
  department   Department? @relation(fields: [departmentId], references: [id])
  complaints   Complaint[]
  assignments  Assignment[]
  createdAt    DateTime @default(now())
}

model Department {
  id         String   @id @default(uuid())
  name       String   @unique
  categories Category[]
  slaHours   Int      @default(48)
  officers   User[]
  complaints Complaint[]
}

model Complaint {
  id              String    @id @default(uuid())
  userId          String
  user            User      @relation(fields: [userId], references: [id])
  title           String
  description     String
  photoKey        String?
  lat             Float
  lng             Float
  status          Status    @default(NEW)
  category        Category?
  severity        Int?      // 1-5
  summary         String?
  classifiedBy    ClassifiedBy?
  departmentId    String?
  department      Department? @relation(fields: [departmentId], references: [id])
  parentId        String?
  parent          Complaint?  @relation("Dup", fields: [parentId], references: [id])
  duplicates      Complaint[] @relation("Dup")
  upvotes         Int       @default(0)
  escalated       Boolean   @default(false)
  escalationLevel Int       @default(0)
  rejectReason    String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  resolvedAt      DateTime?
  assignments     Assignment[]
  audits          AuditLog[]
  @@index([status, departmentId])
  @@index([userId])
}

model Assignment {
  id          String   @id @default(uuid())
  complaintId String
  complaint   Complaint @relation(fields: [complaintId], references: [id])
  officerId   String
  officer     User     @relation(fields: [officerId], references: [id])
  assignedAt  DateTime @default(now())
  active      Boolean  @default(true)
}

model AuditLog {
  id          String   @id @default(uuid())
  complaintId String
  complaint   Complaint @relation(fields: [complaintId], references: [id])
  fromStatus  Status?
  toStatus    Status
  actor       String   // userId or "system:<worker>"
  note        String?
  at          DateTime @default(now())
  @@index([complaintId])
}

model Notification {
  id          String   @id @default(uuid())
  userId      String
  complaintId String
  type        String   // assigned | escalated | resolved | merged
  read        Boolean  @default(false)
  createdAt   DateTime @default(now())
  @@index([userId, read])
}
```

## MongoDB collections

```js
llm_outputs: { _id, complaintId, task: "classify"|"dedup", promptVersion, model,
               input, rawResponse, parsed, valid: Boolean, latencyMs, createdAt }
prompts:     { _id, name: "classify"|"dedup", version: Number, text, active: Boolean, createdAt }
media:       { _id, complaintId, key, contentType, sizeBytes, createdAt }
```

## Kafka event envelope (all topics)

```js
{
  eventId: "uuid",            // idempotency key
  type: "complaint.created",  // = topic name
  version: 1,
  occurredAt: "ISO date",
  complaintId: "uuid",        // also the message key
  payload: { ... }            // per type, below
}
```

| Type | payload |
| --- | --- |
| `complaint.created` | `{ userId, title, description, lat, lng, photoKey }` |
| `complaint.classified` | `{ category, severity, departmentId, summary, classifiedBy, lat, lng }` |
| `complaint.deduped` | `{ category, departmentId, severity }` |
| `complaint.assigned` | `{ departmentId, officerId, userId, slaDeadline }` |
| `complaint.escalated` | `{ departmentId, escalationLevel, userId }` |
| `complaint.resolved` | `{ departmentId, userId, resolvedAt }` |
| `complaint.dlq` | `{ originalTopic, originalEvent, error, attempts, failedAt }` |

## LLM classify output (validated with Zod)

```json
{ "category": "ROAD", "severity": 4, "department": "Public Works", "summary": "Large pothole near gate 2" }
```
`department` is matched by name to `Department.name`; unknown name → fallback mapping by category.

## API (REST, prefix `/api`)

| Method | Path | Role | Notes |
| --- | --- | --- | --- |
| POST | `/auth/register` `/auth/login` `/auth/refresh` `/auth/logout` | public | |
| GET | `/me` | any | |
| POST | `/uploads/presign` | citizen | returns `{ url, key }` |
| POST | `/complaints` | citizen | rate limited |
| POST | `/complaints/transcribe` | citizen | audio → text |
| GET | `/complaints/mine` | citizen | |
| GET | `/complaints/:id` | owner / officer of dept / admin | includes audit trail |
| GET | `/departments/:id/queue` | officer | filters: status, severity, escalated |
| PATCH | `/complaints/:id/status` | officer / admin | body `{ status, note, rejectReason? }` |
| GET | `/stats/public` | public | cached 60 s |
| GET | `/map` | public | open complaints, lat/lng/category only |
| GET | `/admin/dlq` | admin | last 100 DLQ events |
| GET | `/health` `/metrics` | public | |
