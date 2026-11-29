import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import type { BudgetPlan, PlanCategory } from '@/repositories/contracts/budget-plan';
import { useProviderContainer } from '@/providers';
import { useAuth } from '@/features/auth';
import {
  addLine,
  removeLine,
  setSavedAmount,
  setTargetDate,
  updateLineAmount,
} from '../services/plan-service';
import { computeTotals, type BudgetTotals } from '../state/engine';
import { computeSavingsPlan, type SavingsPlan } from '../state/savings';

export interface PlanPayload {
  readonly plan: BudgetPlan;
  readonly totals: BudgetTotals;
  readonly savings: SavingsPlan | null;
}

export interface PlanDetail {
  readonly isOwner: boolean;
  readonly payload: PlanPayload | null;
}

export interface BudgetPlanApi {
  readonly data: PlanDetail | null;
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  readonly busy: boolean;
  readonly actionError: AppError | null;
  addLine(category: PlanCategory, label: string, amount: number): Promise<Result<BudgetPlan>>;
  updateLine(lineId: string, amount: number): Promise<Result<BudgetPlan>>;
  removeLine(lineId: string): Promise<Result<BudgetPlan>>;
  setSaved(amount: number): Promise<Result<BudgetPlan>>;
  setTarget(iso: string | null): Promise<Result<BudgetPlan>>;
  refetch: () => void;
}

export function useBudgetPlan(planId: string): BudgetPlanApi {
  const container = useProviderContainer();
  const auth = useAuth();
  const client = useQueryClient();
  const userId = auth.user?.id ?? null;
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<AppError | null>(null);

  const deps = useMemo(() => ({ plans: container.repositories.budgetPlans }), [container]);

  const query = useQuery({
    queryKey: ['tools', 'plan', container.mode, planId, userId],
    enabled: container.mode === 'demo' && planId.length > 0 && userId !== null,
    staleTime: 2_000,
    queryFn: async (): Promise<Result<PlanDetail>> => {
      const found = await container.repositories.budgetPlans.getById(planId);
      if (!found.ok) return found;
      const plan = found.value;
      if (!plan) return { ok: true, value: { isOwner: false, payload: null } };
      // Minimisation at the boundary: another owner's plan is never projected.
      if (plan.ownerId !== userId) return { ok: true, value: { isOwner: false, payload: null } };
      const totals = computeTotals(plan.lines, plan.savedAmount);
      if (!totals.ok) return totals;
      const savings = computeSavingsPlan({
        remaining: totals.value.remaining,
        targetDate: plan.targetDate,
        nowIso: new Date().toISOString(),
      });
      if (!savings.ok) return savings;
      return {
        ok: true,
        value: {
          isOwner: true,
          payload: { plan, totals: totals.value, savings: savings.value },
        },
      };
    },
  });

  const run = useCallback(
    async (fn: () => Promise<Result<BudgetPlan>>): Promise<Result<BudgetPlan>> => {
      setBusy(true);
      setActionError(null);
      const result = await fn();
      if (result.ok) await client.invalidateQueries({ queryKey: ['tools'] });
      else setActionError(result.error);
      setBusy(false);
      return result;
    },
    [client],
  );

  const add = useCallback(
    (category: PlanCategory, label: string, amount: number) =>
      run(() => addLine(deps, planId, userId ?? '', { category, label, amount })),
    [run, deps, planId, userId],
  );
  const update = useCallback(
    (lineId: string, amount: number) =>
      run(() => updateLineAmount(deps, planId, userId ?? '', lineId, amount)),
    [run, deps, planId, userId],
  );
  const remove = useCallback(
    (lineId: string) => run(() => removeLine(deps, planId, userId ?? '', lineId)),
    [run, deps, planId, userId],
  );
  const setSaved = useCallback(
    (amount: number) => run(() => setSavedAmount(deps, planId, userId ?? '', amount)),
    [run, deps, planId, userId],
  );
  const setTarget = useCallback(
    (iso: string | null) => run(() => setTargetDate(deps, planId, userId ?? '', iso)),
    [run, deps, planId, userId],
  );

  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    data: query.data?.ok ? query.data.value : null,
    isLoading: query.isLoading,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: container.mode !== 'demo',
    busy,
    actionError,
    addLine: add,
    updateLine: update,
    removeLine: remove,
    setSaved,
    setTarget,
    refetch,
  };
}
