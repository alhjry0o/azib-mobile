import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import type { BudgetPlan } from '@/repositories/contracts/budget-plan';
import { useProviderContainer } from '@/providers';
import { useAuth } from '@/features/auth';
import { createPlan, deletePlan, renamePlan } from '../services/plan-service';
import { computeTotals, type BudgetTotals } from '../state/engine';

export interface PlanRow {
  readonly plan: BudgetPlan;
  readonly totals: BudgetTotals | null;
}

export interface BudgetPlansApi {
  readonly rows: readonly PlanRow[];
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  readonly busy: boolean;
  readonly actionError: AppError | null;
  create(name: string): Promise<Result<BudgetPlan>>;
  rename(planId: string, name: string): Promise<Result<BudgetPlan>>;
  remove(planId: string): Promise<Result<void>>;
  refetch: () => void;
}

export function useBudgetPlans(): BudgetPlansApi {
  const container = useProviderContainer();
  const auth = useAuth();
  const client = useQueryClient();
  const userId = auth.user?.id ?? null;
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<AppError | null>(null);

  const deps = useMemo(() => ({ plans: container.repositories.budgetPlans }), [container]);

  const query = useQuery({
    queryKey: ['tools', 'plans', container.mode, userId],
    enabled: container.mode === 'demo' && userId !== null,
    staleTime: 3_000,
    queryFn: async (): Promise<Result<readonly PlanRow[]>> => {
      if (!userId) return { ok: true, value: [] };
      const listed = await container.repositories.budgetPlans.listByOwner(userId);
      if (!listed.ok) return listed;
      return {
        ok: true,
        value: listed.value.map((plan) => {
          const totals = computeTotals(plan.lines, plan.savedAmount);
          return { plan, totals: totals.ok ? totals.value : null };
        }),
      };
    },
  });

  const run = useCallback(
    async <T,>(fn: () => Promise<Result<T>>): Promise<Result<T>> => {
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

  const create = useCallback(
    (name: string) => run(() => createPlan(deps, userId ?? '', name)),
    [run, deps, userId],
  );
  const rename = useCallback(
    (planId: string, name: string) => run(() => renamePlan(deps, planId, userId ?? '', name)),
    [run, deps, userId],
  );
  const remove = useCallback(
    (planId: string) => run(() => deletePlan(deps, planId, userId ?? '')),
    [run, deps, userId],
  );

  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    rows: query.data?.ok ? query.data.value : [],
    isLoading: query.isLoading,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: container.mode !== 'demo',
    busy,
    actionError,
    create,
    rename,
    remove,
    refetch,
  };
}
