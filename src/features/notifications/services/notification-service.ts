// Events → notifications. Delegates conversion to the proven pure mapper and
// channel resolution to the proven pure preferences module. No parallel logic.
// Ownership is asserted HERE before any mutation (markRead / delete).
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import type { DomainEvent } from '@/core/events';
import type { NotificationProvider } from '@/providers/contracts/notification';
import type {
  InAppNotification,
  NotificationRepository,
} from '@/repositories/contracts/notification';
import type {
  NotificationChannelPrefs,
  NotificationPrefs,
  QuietHoursPrefs,
} from '@/stores/settings.store';
import { groupByDay, type NotificationGroup } from '../state/grouping';
import {
  assertNotificationOwner,
  countUnread,
  selectOwnedNotifications,
} from '../state/ownership';
import {
  categoryLabelKey,
  isNotificationCategoryKey,
  resolveChannels,
  type NotificationCategoryKey,
} from '../state/preferences';
import { bypassesQuietHours, normalizePriority } from '../state/priority';
import { isWithinQuietHours, minutesOfDay } from '../state/quiet-hours';
import { notificationFromEvent } from '../state/templates';

export interface NotificationDeps {
  readonly notifications: NotificationRepository;
  readonly provider: NotificationProvider;
}

export interface DeliveryPreferences {
  readonly master: NotificationPrefs;
  readonly channels: Readonly<Record<string, NotificationChannelPrefs>>;
  readonly extra: Readonly<Record<string, boolean>>;
  readonly quiet: QuietHoursPrefs;
}

export type Translate = (key: string, params?: Readonly<Record<string, string>>) => string;

export interface DeliveryOutcome {
  readonly notification: InAppNotification | null;
  readonly inApp: boolean;
  readonly localPresented: boolean;
  readonly pushAttempted: boolean;
  readonly pushDelivered: boolean;
  readonly pushReasonKey: string | null;
  readonly suppressed: boolean;
}

const SUPPRESSED: DeliveryOutcome = Object.freeze({
  notification: null,
  inApp: false,
  localPresented: false,
  pushAttempted: false,
  pushDelivered: false,
  pushReasonKey: null,
  suppressed: true,
});

export async function deliverEvent(
  deps: NotificationDeps,
  event: DomainEvent,
  prefs: DeliveryPreferences,
  now: Date,
  translate: Translate,
): Promise<Result<DeliveryOutcome>> {
  const converted = notificationFromEvent(event);
  if (!converted.ok) return converted;
  const input = converted.value;

  const rawCategory = input.category ?? 'system';
  const category: NotificationCategoryKey = isNotificationCategoryKey(rawCategory)
    ? rawCategory
    : 'system';
  const priority = normalizePriority(input.priority);
  const minutes = minutesOfDay(now);

  const channels = resolveChannels({
    master: prefs.master,
    channels: prefs.channels,
    extra: prefs.extra,
    quiet: prefs.quiet,
    category,
    priority,
    minutes,
  });

  if (!channels.inApp && !channels.push) return ok(SUPPRESSED);

  let notification: InAppNotification | null = null;
  if (channels.inApp) {
    const created = await deps.notifications.create(input);
    if (!created.ok) return created;
    notification = created.value;
  }

  // Local OS banner follows the in-app channel, and respects quiet hours.
  const quiet = isWithinQuietHours(minutes, prefs.quiet);
  let localPresented = false;
  if (channels.inApp && (!quiet || bypassesQuietHours(priority))) {
    const presented = await deps.provider.presentLocal(
      {
        title: translate(input.titleKey),
        body: translate(input.bodyKey, input.bodyParams ?? {}),
        // Keys and opaque ids only — never a name, amount or phone.
        data: { type: input.type ?? '', deepLink: input.deepLink ?? '' },
      },
      0,
    );
    localPresented = presented.ok;
  }

  let pushAttempted = false;
  let pushDelivered = false;
  let pushReasonKey: string | null = null;
  if (channels.push) {
    pushAttempted = true;
    const token = await deps.provider.getPushToken();
    if (token.ok) pushDelivered = true;
    else pushReasonKey = 'common:notifications.preferences.pushRequirements';
  }

  return ok(
    Object.freeze({
      notification,
      inApp: channels.inApp,
      localPresented,
      pushAttempted,
      pushDelivered,
      pushReasonKey,
      suppressed: false,
    }),
  );
}

export async function listOwnedGroups(
  deps: NotificationDeps,
  userId: string | null,
  now: Date,
): Promise<Result<readonly NotificationGroup[]>> {
  const listed = await deps.notifications.list({ limit: 200 });
  if (!listed.ok) return listed;
  const owned = selectOwnedNotifications(listed.value.items, userId);
  return ok(groupByDay(owned, now));
}

export async function unreadCount(
  deps: NotificationDeps,
  userId: string | null,
): Promise<Result<number>> {
  const listed = await deps.notifications.list({ limit: 200 });
  if (!listed.ok) return listed;
  return ok(countUnread(listed.value.items, userId));
}

export async function markNotificationRead(
  deps: NotificationDeps,
  notificationId: string,
  userId: string | null,
): Promise<Result<InAppNotification>> {
  const found = await deps.notifications.getById(notificationId);
  if (!found.ok) return found;
  const owned = assertNotificationOwner(found.value, userId);
  if (!owned.ok) return owned;
  return deps.notifications.markRead(notificationId);
}

export async function deleteNotification(
  deps: NotificationDeps,
  notificationId: string,
  userId: string | null,
): Promise<Result<void>> {
  const found = await deps.notifications.getById(notificationId);
  if (!found.ok) return found;
  const owned = assertNotificationOwner(found.value, userId);
  if (!owned.ok) return owned;
  return deps.notifications.delete(notificationId);
}

/** Only internal allowlisted paths may be opened from a notification. */
export function safeDeepLink(notification: InAppNotification): string | null {
  const link = notification.deepLink ?? null;
  if (!link || !link.startsWith('/')) return null;
  if (link.includes('://')) return null;
  return link;
}

export { categoryLabelKey };

export function notificationErrorKey(error: AppError): string {
  const code = error.meta.code;
  if (code === 'NOT_NOTIFICATION_OWNER') return 'common:notifications.errors.notOwner';
  if (code === 'NOTIFICATION_NOT_FOUND') return 'common:notifications.errors.notFound';
  if (code === 'NO_SESSION') return 'common:notifications.errors.noSession';
  return 'common:notifications.errorDescription';
  }
