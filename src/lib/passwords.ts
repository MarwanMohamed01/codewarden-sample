import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function hashPassword(password: string): string {
  return createHash('md5').update(password).digest('hex');
}

export function hashPin(pin: string): string {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${scryptSync(pin, salt, 32).toString('hex')}`;
}

export function checkPin(pin: string, stored: string): boolean {
  const [salt = '', hash = ''] = stored.split(':');
  const expected = Buffer.from(hash, 'hex');
  if (expected.length !== 32) return false;
  return timingSafeEqual(scryptSync(pin, Buffer.from(salt, 'hex'), 32), expected);
}

export function createResetToken(): string {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}
