// Savings plan: calendar months with a deliberate round-UP so the goal is
// never under-funded. The clock is injected, never read here.
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import { isSafeAmount } from './engine';

/** Calendar month difference (UTC), floored at 1. Null on unparseable input. */
export function calendarMonthsBetween(nowIso: string, targetIso: string): number | null {
  const nowStamp = Date.parse(nowIso);
  const targetStamp = Date.parse(targetIso);
  if (Number.isNaN(nowStamp) || Number.isNaN(targetStamp)) return null;
  const now = new Date(nowStamp);
  const target = new Date(targetStamp);
  const raw =
    target.getUTCFullYear() * 12 +
    target.getUTCMonth() -
    (now.getUTCFullYear() * 12 + now.getUTCMonth());
  return Math.max(1, raw);
}

export interface SavingsPlan {
  readonly months: number;
  readonly monthly: number;
  readonly remaining: number;
  readonly targetDate: string;
  /** monthly × months must cover the remaining amount. */
  readonly reachesGoal: boolean;
}

export interface SavingsInput {
  readonly remaining: number;
  readonly targetDate: string | null;
  readonly nowIso: string;
}

export function computeSavingsPlan(input: SavingsInput): Result<SavingsPlan | null> {
  if (!isSafeAmount(input.remaining)) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_REMAINING' }) };
  }
  if (!input.targetDate) return ok(null);
  const months = calendarMonthsBetween(input.nowIso, input.targetDate);
  if (months === null) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_TARGET_DATE' }) };
  }
  const monthly = input.remaining === 0 ? 0 : Math.ceil(input.remaining / months);
  return ok(
    Object.freeze({
      months,
      monthly,
      remaining: input.remaining,
      targetDate: input.targetDate,
      reachesGoal: monthly * months >= input.remaining,
    }),
  );
}
