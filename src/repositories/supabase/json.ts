// Typed reads for jsonb columns. camelise is SHALLOW on purpose: nested jsonb
// (lines / items / options / weights / customShares) is stored exactly as the
// contract shaped it, so it must never be key-rewritten in either direction.
export function jsonArray<T>(value: unknown): readonly T[] {
  return Array.isArray(value) ? (value as readonly T[]) : [];
}

export function jsonRecord(value: unknown): Readonly<Record<string, unknown>> {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return value as Readonly<Record<string, unknown>>;
  }
  return {};
}
