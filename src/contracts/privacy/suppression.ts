// Small-number suppression ONLY. The entity-aware aggregation stays in
// features/home/stats-privacy.ts so this module never imports repository types.
/**
 * PENDING_POLICY — provisional value from PRODUCT_POLICIES #8, approved by the
 * owner for P07. The UI must always show that the threshold awaits approval.
 */
export const SMALL_NUMBER_THRESHOLD = 10;

export type StatValue =
  | { readonly kind: 'value'; readonly value: number }
  | { readonly kind: 'suppressed' };

export interface StatCell {
  readonly count: StatValue;
  readonly total: StatValue;
}

export function suppressSmallNumber(
  count: number,
  threshold: number = SMALL_NUMBER_THRESHOLD,
): StatValue {
  if (!Number.isFinite(count)) return { kind: 'suppressed' };
  const safe = Math.floor(count);
  if (safe < threshold) return { kind: 'suppressed' };
  return { kind: 'value', value: safe };
}

export function buildStatCell(
  count: number,
  total: number,
  threshold: number = SMALL_NUMBER_THRESHOLD,
): StatCell {
  const cellCount = suppressSmallNumber(count, threshold);
  if (cellCount.kind === 'suppressed') {
    return { count: cellCount, total: { kind: 'suppressed' } };
  }
  const safeTotal = Number.isFinite(total) ? Math.max(0, Math.round(total)) : 0;
  return { count: cellCount, total: { kind: 'value', value: safeTotal } };
}
