import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import { useProviderContainer } from '@/providers';
import { useAuth } from '@/features/auth';
import { useShellStore } from '@/stores';
import type { InAppNotification } from '@/repositories/contracts/notification';
import {
  deleteNotification,
  listOwnedGroups,
  markNotificationRead,
  unreadCount,
} from '../services/notification-service';
import type { NotificationGroup } from '../state/grouping';

export interface NotificationsApi {
  readonly groups: readonly NotificationGroup[];
  readonly unread: number;
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  readonly busy: boolean;
  readonly actionError: AppError | null;
  markRead(id: string): Promise<Result<InAppNotification>>;
  remove(id: string): Promise<Result<void>>;
  refetch: () => void;
}

export function useNotifications(): NotificationsApi {
  const container = useProviderContainer();
  const auth = useAuth();
  const client = useQueryClient();
  const setUnreadNotifications = useShellStore((s) => s.setUnreadNotifications);
  const userId = auth.user?.id ?? null;
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<AppError | null>(null);

  const deps = useMemo(
    () => ({
      notifications: container.repositories.notifications,
      provider: container.providers.notification,
    }),
    [container],
  );

  const query = useQuery({
    queryKey: ['notifications', 'center', container.mode, userId],
    enabled: container.mode === 'demo' && userId !== null,
    staleTime: 3_000,
    queryFn: async (): Promise<Result<readonly NotificationGroup[]>> =>
      listOwnedGroups(deps, userId, new Date()),
  });

  const unreadQuery = useQuery({
    queryKey: ['notifications', 'unread', container.mode, userId],
    enabled: container.mode === 'demo' && userId !== null,
    staleTime: 3_000,
    queryFn: async (): Promise<Result<number>> => unreadCount(deps, userId),
  });

  const unread = unreadQuery.data?.ok ? unreadQuery.data.value : 0;

  // #20: the Dock badge is fed from the real source. The Dock itself and its
  // read hook are untouched — they already read this store value.
  useEffect(() => {
    setUnreadNotifications(unread);
  }, [unread, setUnreadNotifications]);

  const run = useCallback(
    async <T,>(fn: () => Promise<Result<T>>): Promise<Result<T>> => {
      setBusy(true);
      setActionError(null);
      const result = await fn();
      if (result.ok) await client.invalidateQueries({ queryKey: ['notifications'] });
      else setActionError(result.error);
      setBusy(false);
      return result;
    },
    [client],
  );

  const markRead = useCallback(
    (id: string) => run(() => markNotificationRead(deps, id, userId)),
    [run, deps, userId],
  );

  const remove = useCallback(
    (id: string) => run(() => deleteNotification(deps, id, userId)),
    [run, deps, userId],
  );

  const refetch = useCallback(() => {
    void query.refetch();
    void unreadQuery.refetch();
  }, [query, unreadQuery]);

  return {
    groups: query.data?.ok ? query.data.value : [],
    unread,
    isLoading: query.isLoading,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: container.mode !== 'demo',
    busy,
    actionError,
    markRead,
    remove,
    refetch,
  };
}
