import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import { useProviderContainer } from '@/providers';
import { useAuth } from '@/features/auth';
import {
  MAX_COMPARE,
  MIN_COMPARE,
  comparePlans,
  type CompareEntry,
  type CompareResult,
} from '../state/compare';
import { computeTotals } from '../state/engine';

export interface CompareOption {
  readonly planId: string;
  readonly name: string;
  readonly total: number;
  readonly saved: number;
}

export interface PlanCompareApi {
  readonly options: readonly CompareOption[];
  readonly selected: readonly string[];
  readonly result: CompareResult | null;
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  readonly canRun: boolean;
  toggle(planId: string): void;
  clear(): void;
  refetch: () => void;
}

export function usePlanCompare(): PlanCompareApi {
  const container = useProviderContainer();
  const auth = useAuth();
  const userId = auth.user?.id ?? null;
  const [selected, setSelected] = useState<readonly string[]>([]);

  const query = useQuery({
    queryKey: ['tools', 'compare-options', container.mode, userId],
    enabled: container.mode === 'demo' && userId !== null,
    staleTime: 3_000,
    queryFn: async (): Promise<Result<readonly CompareOption[]>> => {
      if (!userId) return { ok: true, value: [] };
      const listed = await container.repositories.budgetPlans.listByOwner(userId);
      if (!listed.ok) return listed;
      const options: CompareOption[] = [];
      for (const plan of listed.value) {
        const totals = computeTotals(plan.lines, plan.savedAmount);
        if (!totals.ok) return totals;
        options.push({
          planId: plan.id,
          name: plan.name,
          total: totals.value.total,
          saved: plan.savedAmount,
        });
      }
      return { ok: true, value: options };
    },
  });

  const options = useMemo(
    () => (query.data?.ok ? query.data.value : []),
    [query.data],
  );

  const toggle = useCallback((planId: string) => {
    setSelected((prev) => {
      if (prev.includes(planId)) return prev.filter((id) => id !== planId);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, planId];
    });
  }, []);

  const clear = useCallback(() => setSelected([]), []);

  const result = useMemo(() => {
    if (selected.length < MIN_COMPARE || selected.length > MAX_COMPARE) return null;
    const entries: CompareEntry[] = [];
    for (const id of selected) {
      const option = options.find((o) => o.planId === id);
      if (!option) return null;
      entries.push({
        planId: option.planId,
        name: option.name,
        total: option.total,
        saved: option.saved,
      });
    }
    const compared = comparePlans(entries);
    return compared.ok ? compared.value : null;
  }, [selected, options]);

  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    options,
    selected,
    result,
    isLoading: query.isLoading,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: container.mode !== 'demo',
    canRun: selected.length >= MIN_COMPARE && selected.length <= MAX_COMPARE,
    toggle,
    clear,
    refetch,
  };
}
