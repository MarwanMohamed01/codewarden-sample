import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyDiscount, formatCents } from '../src/lib/pricing.ts';
import { paidReport } from '../src/lib/reports.ts';

test('small orders have no discount', () => {
  assert.equal(applyDiscount(5_000), 5_000);
});

test('large orders have a 10% discount', () => {
  assert.equal(applyDiscount(20_000), 18_000);
});

test('cents are shown with two decimals', () => {
  assert.equal(formatCents(1_205), '12.05');
});

test('the paid report skips unpaid invoices', () => {
  const report = paidReport([
    { id: 1, customer: 'Ada', amount_cents: 1_000, paid: true },
    { id: 2, customer: 'Bob', amount_cents: 9_000, paid: false },
  ]);
  assert.match(report, /Total: 10\.00/);
  assert.doesNotMatch(report, /Bob/);
});
