// Pure budget engine. Whole YER only, safe integers only, no floats in any
// monetary result. No React, no IO, no clock.
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import type { BudgetLine } from '@/repositories/contracts/budget-plan';

export interface BudgetTotals {
  readonly total: number;
  readonly saved: number;
  readonly remaining: number;
  /** Integer percent, 0 when total is 0 (no division by zero). */
  readonly savedPercent: number;
  readonly byCategory: Readonly<Record<string, number>>;
}

/** Safe, non-negative integer amount. Rejects unsafe magnitudes and floats. */
export function isSafeAmount(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

export function computeTotals(
  lines: readonly BudgetLine[],
  savedAmount: number,
): Result<BudgetTotals> {
  if (!isSafeAmount(savedAmount)) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_SAVED_AMOUNT' }) };
  }
  const byCategory: Record<string, number> = {};
  let total = 0;
  for (const line of lines) {
    if (!isSafeAmount(line.amount)) {
      return {
        ok: false,
        error: AppError.validation({ code: 'INVALID_LINE_AMOUNT', context: { lineId: line.id } }),
      };
    }
    total += line.amount;
    if (!Number.isSafeInteger(total)) {
      return { ok: false, error: AppError.validation({ code: 'TOTAL_OVERFLOW' }) };
    }
    byCategory[line.category] = (byCategory[line.category] ?? 0) + line.amount;
  }
  const remaining = Math.max(0, total - savedAmount);
  const savedPercent = total > 0 ? Math.round(Math.min(1, savedAmount / total) * 100) : 0;
  return ok(
    Object.freeze({
      total,
      saved: savedAmount,
      remaining,
      savedPercent,
      byCategory: Object.freeze(byCategory),
    }),
  );
}

/** Custom line factory. Amount is user-entered; never a built-in price. */
export function makeCustomLine(id: string, label: string, amount: number): Result<BudgetLine> {
  const trimmed = label.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_LINE_LABEL' }) };
  }
  if (!isSafeAmount(amount)) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_LINE_AMOUNT' }) };
  }
  return ok(
    Object.freeze({
      id,
      category: 'extra' as const,
      labelKey: null,
      label: trimmed.slice(0, 120),
      amount,
    }),
  );
}
