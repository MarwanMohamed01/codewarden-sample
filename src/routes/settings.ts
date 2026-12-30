import { Router } from 'express';
import yaml from 'js-yaml';
import set from 'lodash/set.js';
import { requireUser } from '../lib/session.ts';

export const settingsRoutes = Router();

settingsRoutes.use(requireUser);

settingsRoutes.post('/import', (req, res) => {
  const settings = yaml.load(String(req.body));
  res.json({ settings });
});

settingsRoutes.post('/check', (req, res) => {
  const settings = yaml.safeLoad(String(req.body));
  res.json({ valid: typeof settings === 'object' });
});

settingsRoutes.patch('/', (req, res) => {
  const { key, value } = req.body as { key: string; value: unknown };
  const settings = { theme: 'light', language: 'en' };
  set(settings, key, value);
  res.json(settings);
});
