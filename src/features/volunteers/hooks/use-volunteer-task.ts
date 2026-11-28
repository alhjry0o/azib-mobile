import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import type { VolunteerTask } from '@/repositories/contracts/volunteer-task';
import { useProviderContainer } from '@/providers';
import { useAuth } from '@/features/auth';
import { completeTask } from '../services/task-service';
import { validateTaskReport } from '../state/rating';
import {
  toVolunteerTaskPartyView,
  type VolunteerTaskPartyView,
} from '../state/task-view';

export interface VolunteerTaskPayload {
  readonly isAssignee: boolean;
  readonly task: VolunteerTaskPartyView | null;
}

export interface VolunteerTaskApi {
  readonly data: VolunteerTaskPayload | null;
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  readonly busy: boolean;
  readonly actionError: AppError | null;
  readonly reportError: string | null;
  complete(report: string): Promise<Result<VolunteerTask>>;
  refetch: () => void;
}

export function useVolunteerTask(taskId: string): VolunteerTaskApi {
  const container = useProviderContainer();
  const auth = useAuth();
  const client = useQueryClient();
  const userId = auth.user?.id ?? null;
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<AppError | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  const deps = useMemo(
    () => ({
      volunteers: container.repositories.volunteers,
      tasks: container.repositories.volunteerTasks,
      audit: container.repositories.audit,
    }),
    [container],
  );

  const query = useQuery({
    queryKey: ['volunteers', 'task', container.mode, taskId, userId],
    enabled: container.mode === 'demo' && taskId.length > 0 && userId !== null,
    staleTime: 3_000,
    queryFn: async (): Promise<Result<VolunteerTaskPayload>> => {
      const found = await container.repositories.volunteerTasks.getById(taskId);
      if (!found.ok) return found;
      const task = found.value;
      if (!task) return { ok: false, error: AppError.notFound({ code: 'TASK_NOT_FOUND' }) };
      if (task.volunteerId !== userId) {
        return { ok: true, value: { isAssignee: false, task: null } };
      }
      return {
        ok: true,
        value: { isAssignee: true, task: toVolunteerTaskPartyView(task) },
      };
    },
  });

  const complete = useCallback(
    async (report: string): Promise<Result<VolunteerTask>> => {
      setBusy(true);
      setActionError(null);
      setReportError(null);
      const parsed = validateTaskReport(report);
      if (!parsed.ok) {
        const code = parsed.error.meta.code;
        setReportError(
          code === 'TASK_REPORT_TOO_LONG'
            ? 'marketplace:volunteers.errors.taskReportTooLong'
            : 'marketplace:volunteers.errors.taskReportRequired',
        );
        setBusy(false);
        return parsed;
      }
      if (!userId) {
        const failure = AppError.auth({ code: 'NO_SESSION' });
        setActionError(failure);
        setBusy(false);
        return { ok: false, error: failure };
      }
      const result = await completeTask(deps, taskId, userId, parsed.value, new Date());
      if (result.ok) await client.invalidateQueries({ queryKey: ['volunteers'] });
      else setActionError(result.error);
      setBusy(false);
      return result;
    },
    [deps, taskId, userId, client],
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
    reportError,
    complete,
    refetch,
  };
}
