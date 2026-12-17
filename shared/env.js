import 'dotenv/config';
import { z } from 'zod';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Load root .env regardless of cwd.
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

const optionalStr = z.string().optional().transform((v) => v || undefined);

const schema = z.object({
  NODE_ENV: z.string().default('development'),
  LOG_LEVEL: z.string().default('info'),
  API_PORT: z.coerce.number().default(4000),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  JWT_ACCESS_SECRET: z.string().min(1),
  JWT_REFRESH_SECRET: z.string().min(1),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL: z.string().default('7d'),
  DATABASE_URL: z.string().min(1),
  MONGO_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  KAFKA_BROKERS: z.string().min(1),
  KAFKA_CLIENT_ID: z.string().default('civicpulse'),
  LLM_PROVIDER: z.enum(['groq', 'gemini', 'fallback']).default('groq'),
  GROQ_API_KEY: optionalStr,
  GEMINI_API_KEY: optionalStr,
  LLM_MODEL: optionalStr,
  WHISPER_MODEL: z.string().default('whisper-large-v3'),
  LLM_TIMEOUT_MS: z.coerce.number().default(10000),
  R2_ACCOUNT_ID: optionalStr,
  R2_ACCESS_KEY_ID: optionalStr,
  R2_SECRET_ACCESS_KEY: optionalStr,
  R2_BUCKET: z.string().default('civicpulse-media'),
  R2_PUBLIC_URL: optionalStr,
  RATE_LIMIT_CREATE: z.coerce.number().default(5),
  RATE_LIMIT_WINDOW_SEC: z.coerce.number().default(600),
  DEDUP_RADIUS_M: z.coerce.number().default(100),
  DEDUP_WINDOW_DAYS: z.coerce.number().default(7),
  SLA_POLL_SEC: z.coerce.number().default(60),
  SLA_TEST_MINUTES: z.coerce.number().optional().or(z.literal('').transform(() => undefined)),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // logger depends on env, so write directly here.
  process.stderr.write(`Invalid env: ${JSON.stringify(parsed.error.flatten().fieldErrors)}\n`);
  process.exit(1);
}

export const env = parsed.data;
