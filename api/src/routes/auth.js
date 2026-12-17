import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../../../shared/prisma.js';
import { env } from '../../../shared/env.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

const router = Router();
const prod = env.NODE_ENV === 'production';
const COOKIE = {
  httpOnly: true,
  secure: prod,
  sameSite: prod ? 'none' : 'lax', // prod client (Cloudflare Pages) is cross-site
  path: '/api/auth',
  maxAge: 7 * 24 * 3600 * 1000, // shortcut: matches JWT_REFRESH_TTL default; derive if TTL changes
};

const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(8).max(100),
});
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1),
});

const publicUser = ({ id, name, email, role, departmentId }) => ({ id, name, email, role, departmentId });
const signAccess = (u) =>
  jwt.sign({ role: u.role, departmentId: u.departmentId }, env.JWT_ACCESS_SECRET, { subject: u.id, expiresIn: env.JWT_ACCESS_TTL });
const signRefresh = (u) => jwt.sign({}, env.JWT_REFRESH_SECRET, { subject: u.id, expiresIn: env.JWT_REFRESH_TTL });

function issue(res, user, status = 200) {
  res.cookie('refresh', signRefresh(user), COOKIE);
  res.status(status).json({ accessToken: signAccess(user), user: publicUser(user) });
}

router.post('/register', validate(registerSchema), async (req, res) => {
  const { name, email, password } = req.body;
  if (await prisma.user.findUnique({ where: { email } })) throw new HttpError(409, 'Email already registered');
  const user = await prisma.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 10) } });
  issue(res, user, 201);
});

router.post('/login', validate(loginSchema), async (req, res) => {
  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) throw new HttpError(401, 'Invalid credentials');
  issue(res, user);
});

router.post('/refresh', async (req, res) => {
  let sub;
  try {
    ({ sub } = jwt.verify(req.cookies.refresh ?? '', env.JWT_REFRESH_SECRET));
  } catch {
    throw new HttpError(401, 'Invalid refresh token');
  }
  const user = await prisma.user.findUnique({ where: { id: sub } });
  if (!user) throw new HttpError(401, 'Invalid refresh token');
  issue(res, user);
});

router.post('/logout', (req, res) => {
  res.clearCookie('refresh', { ...COOKIE, maxAge: undefined });
  res.status(204).end();
});

export const meRouter = Router().get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) throw new HttpError(401, 'User not found');
  res.json({ user: publicUser(user) });
});

export default router;
