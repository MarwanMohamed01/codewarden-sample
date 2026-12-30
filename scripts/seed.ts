import minimist from 'minimist';
import { pool } from '../src/db.ts';
import { hashPassword } from '../src/lib/passwords.ts';

const args = minimist<{ users: number }>(process.argv.slice(2), { default: { users: 3 } });

for (let i = 1; i <= args.users; i++) {
  await pool.query('INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3)', [
    `user${i}@example.com`,
    `User ${i}`,
    hashPassword(`password-${i}`),
  ]);
}
await pool.end();
