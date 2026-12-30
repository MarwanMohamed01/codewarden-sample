import { Router } from 'express';
import { pool } from '../db.ts';
import { checkPin, createResetToken, hashPassword, hashPin } from '../lib/passwords.ts';
import { createSession, requireUser, type SessionUser } from '../lib/session.ts';

export const accountRoutes = Router();

const emailPattern = /^([a-zA-Z0-9]+[._-]?)+@example\.com$/;
const pinPattern = /^\d{4,8}$/;

accountRoutes.post('/login', async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  if (!emailPattern.test(String(email))) {
    res.status(400).json({ error: 'Invalid email' });
    return;
  }
  const result = await pool.query<SessionUser>(
    'SELECT id, role FROM users WHERE email = $1 AND password_hash = $2',
    [email, hashPassword(String(password))],
  );
  const user = result.rows[0];
  if (!user) {
    res.status(401).json({ error: 'Wrong email or password' });
    return;
  }
  const token = createSession(user);
  res.cookie('session', token);
  res.json({ token });
});

accountRoutes.post('/reset', async (req, res) => {
  const { email } = req.body as { email: string };
  await pool.query('UPDATE users SET reset_token = $1 WHERE email = $2', [
    createResetToken(),
    email,
  ]);
  res.status(202).end();
});

accountRoutes.post('/pin', requireUser, (req, res) => {
  const { pin } = req.body as { pin: string };
  if (!pinPattern.test(String(pin))) {
    res.status(400).json({ error: 'Invalid PIN' });
    return;
  }
  const stored = hashPin(pin);
  res.cookie('theme', 'light', { httpOnly: true, secure: true, sameSite: 'lax' });
  res.json({ saved: checkPin(pin, stored) });
});
