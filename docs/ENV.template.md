# ENV.template.md

Every env var the project uses. Copy the block into `.env` (never commit `.env`). `shared/env.js` validates these with Zod at startup and exits on a missing required var.

```env
# --- General ---
NODE_ENV=development
LOG_LEVEL=info

# --- API ---
API_PORT=4000
CLIENT_ORIGIN=http://localhost:5173
JWT_ACCESS_SECRET=change-me-long-random
JWT_REFRESH_SECRET=change-me-another-long-random
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=7d

# --- Postgres ---
POSTGRES_USER=civic
POSTGRES_PASSWORD=civic
POSTGRES_DB=civicpulse
DATABASE_URL=postgresql://civic:civic@localhost:5432/civicpulse

# --- MongoDB ---
MONGO_URL=mongodb://localhost:27017/civicpulse

# --- Redis ---
REDIS_URL=redis://localhost:6379

# --- Kafka ---
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=civicpulse

# --- LLM ---
LLM_PROVIDER=groq            # groq | gemini | fallback
GROQ_API_KEY=
GEMINI_API_KEY=
LLM_MODEL=                   # e.g. a Groq Llama model or gemini flash model
WHISPER_MODEL=whisper-large-v3
LLM_TIMEOUT_MS=10000

# --- Cloudflare R2 ---
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=civicpulse-media
R2_PUBLIC_URL=

# --- Rules (tunable) ---
RATE_LIMIT_CREATE=5
RATE_LIMIT_WINDOW_SEC=600
DEDUP_RADIUS_M=100
DEDUP_WINDOW_DAYS=7
SLA_POLL_SEC=60
SLA_TEST_MINUTES=            # set only for testing escalation

# --- Client (Vite, must start with VITE_) ---
VITE_API_URL=http://localhost:4000/api
VITE_SOCKET_URL=http://localhost:4000
```

## Production notes
- Generate JWT secrets with `openssl rand -hex 32`.
- Set secrets in GitHub Actions secrets and on the server, never in the repo.
- `CLIENT_ORIGIN` = the Cloudflare Pages URL.
