import jwt from 'jsonwebtoken';
import { env } from '../../../shared/env.js';
import { HttpError } from './error.js';

export function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (!token) throw new HttpError(401, 'Missing token');
  try {
    const { sub, role, departmentId } = jwt.verify(token, env.JWT_ACCESS_SECRET);
    req.user = { id: sub, role, departmentId };
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
  next();
}

export const requireRole = (...roles) => [
  requireAuth,
  (req, res, next) => {
    if (!roles.includes(req.user.role)) throw new HttpError(403, 'Forbidden');
    next();
  },
];
