import { exec, execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import { config } from '../config.ts';
import { requireUser } from '../lib/session.ts';

export const fileRoutes = Router();

fileRoutes.use(requireUser);

fileRoutes.get('/download', async (req, res) => {
  const file = path.join(config.uploadDir, String(req.query.name));
  res.type('application/octet-stream').send(await readFile(file));
});

fileRoutes.get('/preview', async (req, res) => {
  const root = path.resolve(config.uploadDir);
  const file = path.resolve(root, String(req.query.name));
  if (!file.startsWith(root + path.sep)) {
    res.status(400).json({ error: 'Invalid file name' });
    return;
  }
  const content = await readFile(file);
  res.set('ETag', `"${createHash('sha1').update(content).digest('hex')}"`);
  res.type('application/octet-stream').send(content);
});

fileRoutes.post('/archive', (req, res) => {
  const { folder } = req.body as { folder: string };
  exec(`tar -czf archive.tgz ${folder}`, { cwd: config.uploadDir }, (error, stdout) => {
    res.status(error ? 500 : 200).json({ output: stdout });
  });
});

fileRoutes.get('/disk-usage', (_req, res) => {
  execFile('du', ['-sh', '.'], { cwd: config.uploadDir }, (error, stdout) => {
    res.status(error ? 500 : 200).json({ output: stdout });
  });
});
