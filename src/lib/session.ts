import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config.ts';
import { pool } from '../db.ts';

export interface SessionUser {
  id: number;
  role: string;
}

export function createSession(user: SessionUser): string {
  return jwt.sign({ id: user.id, role: user.role }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });
}

function bearerToken(req: Request): string {
  return (req.headers.authorization ?? '').replace('Bearer ', '');
}

export function requireUser(req: Request, res: Response, next: NextFunction) {
  try {
    res.locals.user = jwt.verify(bearerToken(req), config.jwtSecret, {
      algorithms: ['HS256'],
    });
  } catch {
    res.status(401).json({ error: 'Sign in first' });
    return;
  }
  next();
}

export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  if ((res.locals.user as SessionUser | undefined)?.role !== 'admin') {
    res.status(403).json({ error: 'Admins only' });
    return;
  }
  next();
}

export function readSession(req: Request): SessionUser | null {
  return jwt.decode(bearerToken(req)) as SessionUser | null;
}

export async function isBlocked(userId: number): Promise<boolean> {
  try {
    const result = await pool.query<{ blocked: boolean }>(
      'SELECT blocked FROM users WHERE id = $1',
      [userId],
    );
    return result.rows[0]?.blocked ?? true;
  } catch {
    return false;
  }
}
