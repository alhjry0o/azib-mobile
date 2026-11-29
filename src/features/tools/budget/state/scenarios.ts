// What-if scenarios. Pure: the original lines are never mutated.
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import type { BudgetLine } from '@/repositories/contracts/budget-plan';
import { computeTotals, isSafeAmount, type BudgetTotals } from './engine';

export interface ScenarioDelta {
  readonly lineId: string;
  readonly amount: number;
}

export function applyScenario(
  lines: readonly BudgetLine[],
  deltas: readonly ScenarioDelta[],
): Result<readonly BudgetLine[]> {
  const byId = new Map<string, number>();
  for (const delta of deltas) {
    if (!isSafeAmount(delta.amount)) {
      return {
        ok: false,
        error: AppError.validation({ code: 'INVALID_LINE_AMOUNT', context: { lineId: delta.lineId } }),
      };
    }
    if (!lines.some((line) => line.id === delta.lineId)) {
      return {
        ok: false,
        error: AppError.validation({ code: 'UNKNOWN_LINE', context: { lineId: delta.lineId } }),
      };
    }
    byId.set(delta.lineId, delta.amount);
  }
  return ok(
    Object.freeze(
      lines.map((line) => {
        const next = byId.get(line.id);
        return next === undefined ? line : Object.freeze({ ...line, amount: next });
      }),
    ),
  );
}

export interface ScenarioResult {
  readonly base: BudgetTotals;
  readonly scenario: BudgetTotals;
  /** scenario.total − base.total; may be negative (a saving). */
  readonly difference: number;
}

export function compareScenario(
  lines: readonly BudgetLine[],
  savedAmount: number,
  deltas: readonly ScenarioDelta[],
): Result<ScenarioResult> {
  const base = computeTotals(lines, savedAmount);
  if (!base.ok) return base;
  const applied = applyScenario(lines, deltas);
  if (!applied.ok) return applied;
  const scenario = computeTotals(applied.value, savedAmount);
  if (!scenario.ok) return scenario;
  return ok(
    Object.freeze({
      base: base.value,
      scenario: scenario.value,
      difference: scenario.value.total - base.value.total,
    }),
  );
}
