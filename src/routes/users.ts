import { Router } from 'express';
import { pool } from '../db.ts';
import { requireAdmin, requireUser } from '../lib/session.ts';

export const userRoutes = Router();

userRoutes.get('/search', requireUser, async (req, res) => {
  const name = String(req.query.name);
  const result = await pool.query(`SELECT id, name FROM users WHERE name LIKE '%${name}%'`);
  res.json(result.rows);
});

userRoutes.get('/by-email', requireUser, async (req, res) => {
  const email = String(req.query.email);
  const result = await pool.query('SELECT id, name FROM users WHERE email = $1', [email]);
  res.json(result.rows);
});

userRoutes.post('/:id/block', requireUser, requireAdmin, async (req, res) => {
  await pool.query('UPDATE users SET blocked = TRUE WHERE id = $1', [Number(req.params.id)]);
  res.status(204).end();
});

userRoutes.delete('/:id', requireUser, async (req, res) => {
  await pool.query('DELETE FROM users WHERE id = $1', [Number(req.params.id)]);
  res.status(204).end();
});
