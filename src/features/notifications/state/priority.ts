import type { InAppNotificationPriority } from '@/repositories/contracts/notification';

export type NotificationPriority = InAppNotificationPriority;

export const NOTIFICATION_PRIORITIES: readonly NotificationPriority[] = Object.freeze([
  'low',
  'normal',
  'high',
  'urgent',
] as const);

const RANKS: Readonly<Record<NotificationPriority, number>> = {
  low: 0,
  normal: 1,
  high: 2,
  urgent: 3,
};

export function priorityRank(priority: NotificationPriority): number {
  return RANKS[priority];
}

export function isNotificationPriority(value: string): value is NotificationPriority {
  return (NOTIFICATION_PRIORITIES as readonly string[]).includes(value);
}

export function normalizePriority(value: string | null | undefined): NotificationPriority {
  return value && isNotificationPriority(value) ? value : 'normal';
}

/** Only `urgent` may interrupt quiet hours, and only on the push channel. */
export function bypassesQuietHours(priority: NotificationPriority): boolean {
  return priority === 'urgent';
}

export function priorityLabelKey(priority: NotificationPriority): string {
  return `common:notifications.priority.${priority}`;
}
