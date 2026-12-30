import { formatCents } from './pricing.ts';

export interface InvoiceRow {
  id: number;
  customer: string;
  amount_cents: number;
  paid: boolean;
}

export function paidReport(rows: InvoiceRow[]): string {
  const lines: string[] = [];
  let total = 0;
  let largest = 0;
  for (const row of rows) {
    if (!row.paid) continue;
    total += row.amount_cents;
    largest = Math.max(largest, row.amount_cents);
    const id = String(row.id).padStart(6, '0');
    const customer = row.customer.trim().slice(0, 30).padEnd(30, ' ');
    const amount = formatCents(row.amount_cents).padStart(12, ' ');
    lines.push(`${id} ${customer} ${amount}`);
  }
  lines.push('-'.repeat(50));
  lines.push(`Total: ${formatCents(total)}`);
  lines.push(`Largest: ${formatCents(largest)}`);
  lines.push(`Count: ${lines.length - 3}`);
  return lines.join('\n');
}

export function unpaidReport(rows: InvoiceRow[]): string {
  const lines: string[] = [];
  let total = 0;
  let largest = 0;
  for (const row of rows) {
    if (row.paid) continue;
    total += row.amount_cents;
    largest = Math.max(largest, row.amount_cents);
    const id = String(row.id).padStart(6, '0');
    const customer = row.customer.trim().slice(0, 30).padEnd(30, ' ');
    const amount = formatCents(row.amount_cents).padStart(12, ' ');
    lines.push(`${id} ${customer} ${amount}`);
  }
  lines.push('-'.repeat(50));
  lines.push(`Total: ${formatCents(total)}`);
  lines.push(`Largest: ${formatCents(largest)}`);
  lines.push(`Count: ${lines.length - 3}`);
  return lines.join('\n');
}
