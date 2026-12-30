import express from 'express';
import { accountRoutes } from './routes/account.ts';
import { fileRoutes } from './routes/files.ts';
import { invoiceRoutes } from './routes/invoices.ts';
import { pageRoutes } from './routes/pages.ts';
import { settingsRoutes } from './routes/settings.ts';
import { userRoutes } from './routes/users.ts';
import { webhookRoutes } from './routes/webhooks.ts';

export function createApp() {
  const app = express();
  app.use('/webhooks', express.text({ type: '*/*' }), webhookRoutes);
  app.use(express.json());
  app.use(express.text({ type: 'application/yaml' }));
  app.use('/account', accountRoutes);
  app.use('/files', fileRoutes);
  app.use('/invoices', invoiceRoutes);
  app.use('/pages', pageRoutes);
  app.use('/settings', settingsRoutes);
  app.use('/users', userRoutes);
  return app;
}
