# Dependencies.md

Only these packages are allowed. Adding one needs a line here + a reason. Install latest stable and record the installed version in the Version column on first install.

## Runtime / infra
| Tool | Version | Purpose |
| --- | --- | --- |
| Node.js | 20 LTS+ | All backend + build |
| Docker + Compose | latest | Local + prod |
| PostgreSQL image | 16 | Main DB |
| MongoDB image | 7 | LLM outputs |
| Redis image | 7 | Cache, GEO, SLA |
| Redpanda image | latest | Kafka-compatible broker (+ console) |
| Prometheus, Grafana images | latest | Monitoring |

## shared/
| Package | Version | Purpose |
| --- | --- | --- |
| kafkajs | 2.2.4 | Kafka client |
| @prisma/client, prisma (dev) | 6.19.3 (pinned to 6: v7 needs driver adapters) | Postgres ORM |
| mongoose | 9.13.6 | Mongo |
| ioredis | 6.2.0 | Redis |
| zod | 4.6.7 | Validation |
| pino, pino-pretty (dev) | 10.4.0 | Logging |
| dotenv | 16.6.1 | Env loading |
| prom-client | | Metrics |
| @socket.io/redis-emitter | | Workers push to sockets |

## api/
| Package | Version | Purpose |
| --- | --- | --- |
| express | 5.x (installed) | HTTP |
| helmet, cors, cookie-parser | installed | Security / cookies |
| bcrypt | 6.0.0 | Password hashing |
| jsonwebtoken | installed | JWT |
| socket.io, @socket.io/redis-adapter | | Realtime |
| @aws-sdk/client-s3, @aws-sdk/s3-request-presigner | installed | Cloudflare R2 presigned URLs |
| multer | | Audio upload for transcribe |

## workers/
| Package | Version | Purpose |
| --- | --- | --- |
| groq-sdk or @google/generative-ai | | LLM + Whisper (behind `shared/llm.js`) |
| string-similarity (or own Jaccard fn) | | Dedup fallback |

## client/
| Package | Version | Purpose |
| --- | --- | --- |
| react, react-dom, react-router-dom | | UI |
| vite | | Build |
| tailwindcss | | Styling |
| axios | | HTTP |
| leaflet, react-leaflet | | Map |
| socket.io-client | | Realtime |
| react-hot-toast | | Toasts |

## Dev / test
| Package | Version | Purpose |
| --- | --- | --- |
| vitest | | Unit tests |
| supertest | | API tests |
| eslint, prettier | | Lint/format |
| k6 (binary) | | Load test |
| nodemon | installed | Dev reload |
