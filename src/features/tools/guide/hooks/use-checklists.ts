import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import type { Checklist } from '@/repositories/contracts/checklist';
import { useProviderContainer } from '@/providers';
import { useAuth } from '@/features/auth';
import { createFromTemplate, cycleItemState } from '../services/checklist-service';
import { computeProgress, type ProgressResult } from '../state/progress';

export interface ChecklistRow {
  readonly checklist: Checklist;
  readonly progress: ProgressResult;
}

export interface ChecklistsApi {
  readonly rows: readonly ChecklistRow[];
  readonly activeId: string | null;
  readonly active: ChecklistRow | null;
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  readonly busy: boolean;
  readonly actionError: AppError | null;
  setActiveId(id: string | null): void;
  create(templateKey: string): Promise<Result<Checklist>>;
  cycle(checklistId: string, itemId: string): Promise<Result<Checklist>>;
  refetch: () => void;
}

export function useChecklists(): ChecklistsApi {
  const container = useProviderContainer();
  const auth = useAuth();
  const client = useQueryClient();
  const userId = auth.user?.id ?? null;
  const [activeId, setActiveId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<AppError | null>(null);

  const deps = useMemo(() => ({ checklists: container.repositories.checklists }), [container]);

  const query = useQuery({
    queryKey: ['tools', 'checklists', container.mode, userId],
    enabled: container.mode === 'demo' && userId !== null,
    staleTime: 3_000,
    queryFn: async (): Promise<Result<readonly ChecklistRow[]>> => {
      if (!userId) return { ok: true, value: [] };
      const listed = await container.repositories.checklists.listByOwner(userId);
      if (!listed.ok) return listed;
      return {
        ok: true,
        value: listed.value.map((checklist) => ({
          checklist,
          progress: computeProgress(checklist.items),
        })),
      };
    },
  });

  const rows = query.data?.ok ? query.data.value : [];
  const active = rows.find((row) => row.checklist.id === activeId) ?? null;

  const run = useCallback(
    async (fn: () => Promise<Result<Checklist>>): Promise<Result<Checklist>> => {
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
    async (templateKey: string): Promise<Result<Checklist>> => {
      const result = await run(() => createFromTemplate(deps, userId ?? '', templateKey));
      if (result.ok) setActiveId(result.value.id);
      return result;
    },
    [run, deps, userId],
  );

  const cycle = useCallback(
    (checklistId: string, itemId: string) =>
      run(() => cycleItemState(deps, checklistId, userId ?? '', itemId)),
    [run, deps, userId],
  );

  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    rows,
    activeId,
    active,
    isLoading: query.isLoading,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: container.mode !== 'demo',
    busy,
    actionError,
    setActiveId,
    create,
    cycle,
    refetch,
  };
}
