// Per-user isolation. The repository cannot know the caller, so the guard
// lives in the domain and is applied by the service/hook before any write.
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import type { InAppNotification } from '@/repositories/contracts/notification';

export function assertNotificationOwner(
  notification: InAppNotification | null,
  userId: string | null,
): Result<InAppNotification> {
  if (!userId) return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
  if (!notification) {
    return { ok: false, error: AppError.notFound({ code: 'NOTIFICATION_NOT_FOUND' }) };
  }
  if (notification.userId !== userId) {
    return { ok: false, error: AppError.forbidden({ code: 'NOT_NOTIFICATION_OWNER' }) };
  }
  return ok(notification);
}

/** Projection for lists: another user's notification is never returned. */
export function selectOwnedNotifications(
  notifications: readonly InAppNotification[],
  userId: string | null,
): readonly InAppNotification[] {
  if (!userId) return [];
  return notifications.filter((notification) => notification.userId === userId);
}

export function countUnread(
  notifications: readonly InAppNotification[],
  userId: string | null,
): number {
  return selectOwnedNotifications(notifications, userId).filter((n) => !n.read).length;
}
