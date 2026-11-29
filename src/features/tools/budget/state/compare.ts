// Side-by-side comparison of 2 or 3 plans. Whole YER, integer differences.
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import { isSafeAmount } from './engine';

export const MIN_COMPARE = 2;
export const MAX_COMPARE = 3;

export interface CompareEntry {
  readonly planId: string;
  readonly name: string;
  readonly total: number;
  readonly saved: number;
}

export interface CompareRow extends CompareEntry {
  readonly remaining: number;
  /** total − first plan's total. */
  readonly versusFirst: number;
}

export interface CompareResult {
  readonly rows: readonly CompareRow[];
  readonly minTotal: number;
  readonly maxTotal: number;
  readonly spread: number;
}

export function comparePlans(entries: readonly CompareEntry[]): Result<CompareResult> {
  if (entries.length < MIN_COMPARE || entries.length > MAX_COMPARE) {
    return { ok: false, error: AppError.validation({ code: 'COMPARE_SIZE' }) };
  }
  for (const entry of entries) {
    if (!isSafeAmount(entry.total) || !isSafeAmount(entry.saved)) {
      return {
        ok: false,
        error: AppError.validation({ code: 'INVALID_COMPARE_AMOUNT', context: { planId: entry.planId } }),
      };
    }
  }
  const first = entries[0];
  if (!first) return { ok: false, error: AppError.validation({ code: 'COMPARE_SIZE' }) };
  const rows = entries.map((entry) =>
    Object.freeze({
      ...entry,
      remaining: Math.max(0, entry.total - entry.saved),
      versusFirst: entry.total - first.total,
    }),
  );
  const totals = entries.map((entry) => entry.total);
  const minTotal = Math.min(...totals);
  const maxTotal = Math.max(...totals);
  return ok(
    Object.freeze({
      rows: Object.freeze(rows),
      minTotal,
      maxTotal,
      spread: maxTotal - minTotal,
    }),
  );
}
