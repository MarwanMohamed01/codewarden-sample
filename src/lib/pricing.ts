const DISCOUNT_FROM_CENTS = 10_000;

export function applyDiscount(amountCents: number): number {
  if (amountCents > DISCOUNT_FROM_CENTS) {
    return Math.round(amountCents * 0.9);
  }
  return amountCents;
}

export function pageOffset(page: number, pageSize: number): number {
  return page * pageSize;
}

export function formatCents(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function parseCents(value: string): number {
  return Math.round(Number(value) * 100);
}
