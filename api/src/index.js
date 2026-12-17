import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from '../../shared/env.js';
import { logger } from '../../shared/logger.js';
import authRouter, { meRouter } from './routes/auth.js';
import { requireRole } from './middleware/auth.js';
import uploadsRouter from './routes/uploads.js';
import complaintsRouter from './routes/complaints.js';
import { errorHandler } from './middleware/error.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const health = (req, res) => res.json({ status: 'ok' });
app.get('/health', health);
app.get('/api/health', health);
app.use('/api/auth', authRouter);
app.use('/api', meRouter);
app.use('/api/uploads', uploadsRouter);
app.use('/api/complaints', complaintsRouter);
// Temporary: proves requireRole works until real officer routes land (Day 5).
app.get('/api/officer/ping', requireRole('OFFICER', 'ADMIN'), (req, res) => res.json({ ok: true }));
app.use(errorHandler);

app.listen(env.API_PORT, () => logger.info(`api listening on ${env.API_PORT}`));
