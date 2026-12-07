// The single registry of notification types (HRD P16 §4).
// Templates are i18n keys; routes are allowlisted internal paths.
import type { DomainEventType } from '@/core/events';
import type { NotificationCategoryKey } from './preferences';
import type { NotificationPriority } from './priority';

export interface NotificationTypeDefinition {
  readonly type: DomainEventType;
  readonly category: NotificationCategoryKey;
  readonly priority: NotificationPriority;
  readonly titleKey: string;
  readonly bodyKey: string;
  /** Internal path template. `:name` placeholders resolve from event params. */
  readonly route: string;
}

export const NOTIFICATION_TYPES: readonly NotificationTypeDefinition[] = Object.freeze([
  Object.freeze({
    type: 'application.status_updated',
    category: 'assistance',
    priority: 'normal',
    titleKey: 'common:notifications.types.applicationStatus.title',
    bodyKey: 'common:notifications.types.applicationStatus.body',
    route: '/assistance/:id',
  }),
  Object.freeze({
    // M2.2: the event follows the unified status name `info_required`, while the
    // display keys keep `infoRequested`. That separation is intentional.
    type: 'application.info_required',
    category: 'assistance',
    priority: 'high',
    titleKey: 'common:notifications.types.infoRequested.title',
    bodyKey: 'common:notifications.types.infoRequested.body',
    route: '/assistance/:id/info-request',
  }),
  Object.freeze({
    type: 'application.approved',
    category: 'assistance',
    priority: 'high',
    titleKey: 'common:notifications.types.approved.title',
    bodyKey: 'common:notifications.types.approved.body',
    route: '/assistance/:id/decision',
  }),
  Object.freeze({
    type: 'application.rejected',
    category: 'assistance',
    priority: 'high',
    titleKey: 'common:notifications.types.rejected.title',
    bodyKey: 'common:notifications.types.rejected.body',
    route: '/assistance/:id/decision',
  }),
  Object.freeze({
    type: 'offer.published',
    category: 'marketplace',
    priority: 'low',
    titleKey: 'common:notifications.types.offerPublished.title',
    bodyKey: 'common:notifications.types.offerPublished.body',
    route: '/partners/offers/:id',
  }),
  Object.freeze({
    type: 'offer.expired',
    category: 'marketplace',
    priority: 'low',
    titleKey: 'common:notifications.types.offerExpired.title',
    bodyKey: 'common:notifications.types.offerExpired.body',
    route: '/partners/:id/offers',
  }),
  Object.freeze({
    type: 'wedding.invitation',
    category: 'weddings',
    priority: 'high',
    titleKey: 'common:notifications.types.weddingInvitation.title',
    bodyKey: 'common:notifications.types.weddingInvitation.body',
    route: '/weddings/:id',
  }),
  Object.freeze({
    type: 'wedding.poll_opened',
    category: 'weddings',
    priority: 'normal',
    titleKey: 'common:notifications.types.pollOpened.title',
    bodyKey: 'common:notifications.types.pollOpened.body',
    route: '/weddings/:id/polls',
  }),
  Object.freeze({
    type: 'wedding.date_changed',
    category: 'weddings',
    priority: 'urgent',
    titleKey: 'common:notifications.types.dateChanged.title',
    bodyKey: 'common:notifications.types.dateChanged.body',
    route: '/weddings/:id/countdown',
  }),
  Object.freeze({
    type: 'wedding.budget_updated',
    category: 'weddings',
    priority: 'normal',
    titleKey: 'common:notifications.types.budgetUpdated.title',
    bodyKey: 'common:notifications.types.budgetUpdated.body',
    route: '/weddings/:id/budget',
  }),
  Object.freeze({
    type: 'volunteer.task_assigned',
    category: 'volunteers',
    priority: 'high',
    titleKey: 'common:notifications.types.taskAssigned.title',
    bodyKey: 'common:notifications.types.taskAssigned.body',
    route: '/volunteers/tasks/:id',
  }),
  Object.freeze({
    type: 'system.announcement',
    category: 'system',
    priority: 'normal',
    titleKey: 'common:notifications.types.announcement.title',
    bodyKey: 'common:notifications.types.announcement.body',
    route: '/learn',
  }),
  Object.freeze({
    type: 'souk.request_received',
    category: 'marketplace',
    priority: 'high',
    titleKey: 'common:notifications.types.soukRequestReceived.title',
    bodyKey: 'common:notifications.types.soukRequestReceived.body',
    route: '/souk/inbox',
  }),
  Object.freeze({
    type: 'souk.request_accepted',
    category: 'marketplace',
    priority: 'high',
    titleKey: 'common:notifications.types.soukRequestAccepted.title',
    bodyKey: 'common:notifications.types.soukRequestAccepted.body',
    route: '/souk/coordination/:id',
  }),
  Object.freeze({
    type: 'souk.request_rejected',
    category: 'marketplace',
    priority: 'normal',
    titleKey: 'common:notifications.types.soukRequestRejected.title',
    bodyKey: 'common:notifications.types.soukRequestRejected.body',
    route: '/souk/requests',
  }),
  Object.freeze({
    type: 'souk.handover_completed',
    category: 'marketplace',
    priority: 'normal',
    titleKey: 'common:notifications.types.soukHandoverCompleted.title',
    bodyKey: 'common:notifications.types.soukHandoverCompleted.body',
    route: '/souk/requests',
  }),
] as const);

export function notificationDefinition(type: string): NotificationTypeDefinition | null {
  return NOTIFICATION_TYPES.find((entry) => entry.type === type) ?? null;
}

const PLACEHOLDER_RE = /:([A-Za-z][A-Za-z0-9]*)/g;

/**
 * Resolves an internal route template. Returns null when any placeholder is
 * unresolved — a notification must never carry a half-built destination.
 */
export function resolveRoute(
  template: string,
  params: Readonly<Record<string, string>>,
): string | null {
  let missing = false;
  const resolved = template.replace(PLACEHOLDER_RE, (_whole, name: string) => {
    const value = params[name];
    if (!value) {
      missing = true;
      return '';
    }
    return encodeURIComponent(value);
  });
  if (missing) return null;
  return resolved.startsWith('/') ? resolved : null;
}
