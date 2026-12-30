import https from 'node:https';
import { config } from '../config.ts';

const agent = new https.Agent({ rejectUnauthorized: false });

export function fetchRate(currency: 'EUR' | 'GBP'): Promise<number> {
  return new Promise((resolve, reject) => {
    https
      .get({ host: config.ratesHost, path: `/v1/${currency}`, agent }, (response) => {
        let body = '';
        response.on('data', (chunk: Buffer) => (body += chunk.toString()));
        response.on('end', () => resolve(Number(body)));
      })
      .on('error', reject);
  });
}
