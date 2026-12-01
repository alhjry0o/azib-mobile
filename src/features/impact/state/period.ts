import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';

export interface ImpactPeriod {
  readonly fromIso: string;
  readonly toIso: string;
}

export function resolvePeriod(
  fromIso: string | null,
  toIso: string | null,
): Result<ImpactPeriod | null> {
  if (fromIso === null && toIso === null) return ok(null);
  if (fromIso === null || toIso === null) {
    return { ok: false, error: AppError.validation({ code: 'INCOMPLETE_PERIOD' }) };
  }
  const from = Date.parse(fromIso);
  const to = Date.parse(toIso);
  if (Number.isNaN(from) || Number.isNaN(to)) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_PERIOD' }) };
  }
  if (to < from) {
    return { ok: false, error: AppError.validation({ code: 'INVERTED_PERIOD' }) };
  }
  return ok(Object.freeze({ fromIso, toIso }));
}

/** Inclusive on both ends. No period ⇒ everything passes. */
export function isWithinPeriod(iso: string, period: ImpactPeriod | null): boolean {
  if (period === null) return true;
  const stamp = Date.parse(iso);
  if (Number.isNaN(stamp)) return false;
  const from = Date.parse(period.fromIso);
  const to = Date.parse(period.toIso);
  return stamp >= from && stamp <= to;
}
