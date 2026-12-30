import { Router } from 'express';
import { pool } from '../db.ts';
import { applyDiscount, pageOffset } from '../lib/pricing.ts';
import { fetchRate } from '../lib/rates.ts';
import { type InvoiceRow, paidReport, unpaidReport } from '../lib/reports.ts';
import { retry } from '../lib/retry.ts';
import { isBlocked, readSession, requireUser, type SessionUser } from '../lib/session.ts';
import { listSortClause, sortClause } from '../lib/sorting.ts';

export const invoiceRoutes = Router();

const PAGE_SIZE = 20;

async function writeAudit(userId: number, action: string): Promise<void> {
  await pool.query('INSERT INTO audit_log (user_id, action) VALUES ($1, $2)', [userId, action]);
}

invoiceRoutes.get('/export', async (req, res) => {
  const user = readSession(req);
  if (!user) {
    res.status(401).end();
    return;
  }
  const result = await pool.query<InvoiceRow>('SELECT * FROM invoices WHERE user_id = $1', [
    user.id,
  ]);
  const report = req.query.paid === 'true' ? paidReport : unpaidReport;
  res.type('text').send(report(result.rows));
});

invoiceRoutes.use(requireUser);

invoiceRoutes.get('/', async (req, res) => {
  const user = res.locals.user as SessionUser;
  const page = Math.max(1, Number(req.query.page) || 1);
  const order = listSortClause(String(req.query.sort));
  const result = await pool.query<InvoiceRow>(
    `SELECT * FROM invoices WHERE user_id = $1 ${order} LIMIT $2 OFFSET $3`,
    [user.id, PAGE_SIZE, pageOffset(page, PAGE_SIZE)],
  );
  res.json(result.rows);
});

invoiceRoutes.get('/archive', async (req, res) => {
  const user = res.locals.user as SessionUser;
  const order = sortClause(String(req.query.sort), String(req.query.direction));
  const result = await pool.query<InvoiceRow>(
    `SELECT * FROM invoices WHERE paid AND user_id = $1 ${order}`,
    [user.id],
  );
  res.json(result.rows);
});

invoiceRoutes.get('/:id', async (req, res) => {
  const result = await pool.query<InvoiceRow>('SELECT * FROM invoices WHERE id = $1', [
    Number(req.params.id),
  ]);
  res.json(result.rows[0] ?? null);
});

invoiceRoutes.get('/:id/price', async (req, res) => {
  const user = res.locals.user as SessionUser;
  const result = await pool.query<InvoiceRow>(
    'SELECT * FROM invoices WHERE id = $1 AND user_id = $2',
    [Number(req.params.id), user.id],
  );
  const invoice = result.rows[0];
  if (!invoice) {
    res.status(404).end();
    return;
  }
  const rate = await retry(() => fetchRate(req.query.currency === 'GBP' ? 'GBP' : 'EUR'));
  res.json({ price: Math.round(applyDiscount(invoice.amount_cents) * rate) });
});

invoiceRoutes.post('/withdraw', async (req, res) => {
  const user = res.locals.user as SessionUser;
  const amount = Number((req.body as { amount: unknown }).amount);
  if (!Number.isSafeInteger(amount) || amount <= 0 || (await isBlocked(user.id))) {
    res.status(400).json({ error: 'Not allowed' });
    return;
  }
  const result = await pool.query<{ balance_cents: number }>(
    'SELECT balance_cents FROM users WHERE id = $1',
    [user.id],
  );
  const balance = result.rows[0]?.balance_cents ?? 0;
  if (balance < amount) {
    res.status(409).json({ error: 'Balance too low' });
    return;
  }
  await pool.query('UPDATE users SET balance_cents = $1 WHERE id = $2', [
    balance - amount,
    user.id,
  ]);
  writeAudit(user.id, 'withdraw');
  res.json({ balance: balance - amount });
});

invoiceRoutes.post('/transfer-fee', async (_req, res) => {
  const user = res.locals.user as SessionUser;
  const result = await pool.query(
    'UPDATE users SET balance_cents = balance_cents - $1 WHERE id = $2 AND balance_cents >= $1',
    [100, user.id],
  );
  if (result.rowCount === 0) {
    res.status(409).json({ error: 'Balance too low' });
    return;
  }
  await writeAudit(user.id, 'transfer-fee');
  res.status(204).end();
});
