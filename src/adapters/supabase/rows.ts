// Row helpers. camelise is shallow: nested jsonb (payload / options / lines)
// is stored exactly as the contract shaped it, so it must NOT be rewritten.
import type { BaseEntity, DataOrigin, PagedResult } from '@/repositories/types';

export type Row = Record<string, unknown>;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A non-uuid id can never match a row: getById returns null, not a 22P02. */
export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export function camelise(row: Row): Row {
  const out: Row = {};
  for (const [key, value] of Object.entries(row)) {
    out[key.replace(/_([a-z0-9])/g, (_all, ch: string) => ch.toUpperCase())] = value;
  }
  return out;
}

export function baseOf(camel: Row): BaseEntity {
  return {
    id: String(camel.id),
    createdAt: String(camel.createdAt),
    updatedAt: String(camel.updatedAt),
    dataOrigin: (camel.dataOrigin === 'demo' ? 'demo' : 'real') as DataOrigin,
  };
}

export function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

export function textOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

export function numberOrNull(value: unknown): number | null {
  return typeof value === 'number' ? value : null;
}

export function strings(value: unknown): readonly string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

export function page<T>(
  items: readonly T[],
  total: number,
  limit: number,
  offset: number,
): PagedResult<T> {
  return { items, total, limit, offset };
}

export function rangeOf(query?: { limit?: number; offset?: number }): {
  limit: number;
  offset: number;
} {
  return { limit: query?.limit ?? 20, offset: query?.offset ?? 0 };
}
