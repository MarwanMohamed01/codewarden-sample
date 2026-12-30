const columns = { customer: 'customer', amount: 'amount_cents', date: 'created_at' } as const;

export function sortClause(column: string, direction: string): string {
  return `ORDER BY ${column} ${direction === 'desc' ? 'DESC' : 'ASC'}`;
}

export function listSortClause(key: string): string {
  const column = Object.hasOwn(columns, key) ? columns[key as keyof typeof columns] : 'created_at';
  return `ORDER BY ${column}`;
}
