export function toXml(customer: string, amountCents: number): string {
  return `<invoice customer="${encodeURIComponent(customer)}" amount="${amountCents}" />`;
}
