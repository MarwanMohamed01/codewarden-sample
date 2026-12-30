import { Router } from 'express';
import escape from 'lodash/escape.js';

export const pageRoutes = Router();

const partners = new Map([
  ['docs', 'https://docs.example.com/'],
  ['status', 'https://status.example.com/'],
]);

pageRoutes.get('/welcome', (req, res) => {
  res.type('html').send(`<h1>Welcome, ${String(req.query.name)}</h1>`);
});

pageRoutes.get('/goodbye', (req, res) => {
  res.type('html').send(`<h1>Goodbye, ${escape(String(req.query.name))}</h1>`);
});

pageRoutes.get('/continue', (req, res) => {
  res.redirect(String(req.query.next));
});

pageRoutes.get('/partner', (req, res) => {
  res.redirect(partners.get(String(req.query.id)) ?? '/');
});

pageRoutes.get('/thumbnail', async (req, res) => {
  const image = await fetch(String(req.query.url));
  res.type('application/octet-stream').send(Buffer.from(await image.arrayBuffer()));
});

pageRoutes.get('/partner-status', async (req, res) => {
  const url = partners.get(String(req.query.id));
  if (!url) {
    res.status(404).end();
    return;
  }
  const response = await fetch(url);
  res.json({ up: response.ok });
});
