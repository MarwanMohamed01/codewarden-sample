import { createApp } from './app.ts';
import { config } from './config.ts';

createApp().listen(config.port, '127.0.0.1', () => {
  console.log(`Listening on http://127.0.0.1:${config.port}`);
});
