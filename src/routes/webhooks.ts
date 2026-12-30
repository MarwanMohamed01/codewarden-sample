import { createHmac, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { config } from '../config.ts';

export const webhookRoutes = Router();

function sign(body: string): string {
  return createHmac('sha256', config.webhookSecret).update(body).digest('hex');
}

webhookRoutes.post('/payments', (req, res) => {
  const signature = req.get('x-signature') ?? '';
  if (signature !== sign(String(req.body))) {
    res.status(401).end();
    return;
  }
  res.status(202).end();
});

webhookRoutes.post('/refunds', (req, res) => {
  const signature = Buffer.from(req.get('x-signature') ?? '');
  const expected = Buffer.from(sign(String(req.body)));
  if (signature.length !== expected.length || !timingSafeEqual(signature, expected)) {
    res.status(401).end();
    return;
  }
  res.status(202).end();
});
