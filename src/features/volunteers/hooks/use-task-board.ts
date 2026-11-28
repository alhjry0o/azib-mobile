// Unified BOARD (display only). Two domains stay separate: volunteer tasks go
// through the volunteer task service; ambassador tasks keep their P11 flow.
// This hook never touches applications / partnerVerifications / jobApplications.
import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import type { VolunteerTask } from '@/repositories/contracts/volunteer-task';
import { useProviderContainer } from '@/providers';
import { useAuth } from '@/features/auth';
import { acceptTask, declineTask } from '../services/task-service';
import {
  DEFAULT_TASK_FILTERS,
  ambassadorTaskToView,
  filterTaskViews,
  volunteerTaskToView,
  type TaskView,
  type TaskViewFilters,
} from '../state/task-view';

export interface TaskBoardApi {
  readonly rows: readonly TaskView[];
  readonly filters: TaskViewFilters;
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  readonly busy: boolean;
  readonly actionError: AppError | null;
  setFilters: (next: TaskViewFilters) => void;
  clearFilters: () => void;
  accept(taskId: string): Promise<Result<VolunteerTask>>;
  decline(taskId: string): Promise<Result<VolunteerTask>>;
  refetch: () => void;
}

export function useTaskBoard(): TaskBoardApi {
  const container = useProviderContainer();
  const auth = useAuth();
  const client = useQueryClient();
  const userId = auth.user?.id ?? null;
  const [filters, setFilters] = useState<TaskViewFilters>(DEFAULT_TASK_FILTERS);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<AppError | null>(null);

  const deps = useMemo(
    () => ({
      volunteers: container.repositories.volunteers,
      tasks: container.repositories.volunteerTasks,
      audit: container.repositories.audit,
    }),
    [container],
  );

  const query = useQuery({
    queryKey: ['volunteers', 'board', container.mode, userId],
    enabled: container.mode === 'demo' && userId !== null,
    staleTime: 5_000,
    queryFn: async (): Promise<Result<readonly TaskView[]>> => {
      if (!userId) return { ok: true, value: [] };
      const volunteerTasks = await container.repositories.volunteerTasks.listByVolunteer(userId);
      if (!volunteerTasks.ok) return volunteerTasks;
      const ambassadorTasks = await container.repositories.ambassadors.listTasks(userId);
      if (!ambassadorTasks.ok) return ambassadorTasks;
      return {
        ok: true,
        value: [
          ...volunteerTasks.value.map(volunteerTaskToView),
          ...ambassadorTasks.value.map(ambassadorTaskToView),
        ],
      };
    },
  });

  const rows = useMemo(() => {
    const views = query.data?.ok ? query.data.value : [];
    return filterTaskViews(views, filters);
  }, [query.data, filters]);

  const run = useCallback(
    async (fn: () => Promise<Result<VolunteerTask>>): Promise<Result<VolunteerTask>> => {
      setBusy(true);
      setActionError(null);
      if (!userId) {
        const failure = AppError.auth({ code: 'NO_SESSION' });
        setActionError(failure);
        setBusy(false);
        return { ok: false, error: failure };
      }
      const result = await fn();
      if (result.ok) await client.invalidateQueries({ queryKey: ['volunteers'] });
      else setActionError(result.error);
      setBusy(false);
      return result;
    },
    [userId, client],
  );

  const accept = useCallback(
    (taskId: string) => run(() => acceptTask(deps, taskId, userId ?? '', new Date())),
    [run, deps, userId],
  );

  const decline = useCallback(
    (taskId: string) =>
      run(() =>
        declineTask(deps, taskId, userId ?? '', new Date(), 'marketplace:volunteers.task.declined'),
      ),
    [run, deps, userId],
  );

  const clearFilters = useCallback(() => setFilters(DEFAULT_TASK_FILTERS), []);
  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    rows,
    filters,
    isLoading: query.isLoading,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: container.mode !== 'demo',
    busy,
    actionError,
    setFilters,
    clearFilters,
    accept,
    decline,
    refetch,
  };
}
