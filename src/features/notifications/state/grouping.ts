import type { InAppNotification } from '@/repositories/contracts/notification';
import { normalizePriority, priorityRank } from './priority';

export type DayBucket = 'today' | 'yesterday' | 'earlier';

export interface NotificationGroup {
  readonly bucket: DayBucket;
  readonly labelKey: string;
  readonly items: readonly InAppNotification[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

function utcDayStamp(iso: string): number | null {
  const stamp = Date.parse(iso);
  if (Number.isNaN(stamp)) return null;
  return Math.floor(stamp / DAY_MS);
}

export function bucketOf(iso: string, now: Date): DayBucket {
  const day = utcDayStamp(iso);
  if (day === null) return 'earlier';
  const today = Math.floor(now.getTime() / DAY_MS);
  if (day === today) return 'today';
  if (day === today - 1) return 'yesterday';
  return 'earlier';
}

export function bucketLabelKey(bucket: DayBucket): string {
  return `common:notifications.groups.${bucket}`;
}

const ORDER: readonly DayBucket[] = ['today', 'yesterday', 'earlier'];

/**
 * Groups by UTC day, newest first. Inside a bucket: unread first, then
 * priority, then recency. Unparseable dates sink to `earlier`.
 */
export function groupByDay(
  notifications: readonly InAppNotification[],
  now: Date,
): readonly NotificationGroup[] {
  const buckets = new Map<DayBucket, InAppNotification[]>();
  for (const notification of notifications) {
    const bucket = bucketOf(notification.createdAt, now);
    const list = buckets.get(bucket) ?? [];
    list.push(notification);
    buckets.set(bucket, list);
  }
  const groups: NotificationGroup[] = [];
  for (const bucket of ORDER) {
    const items = buckets.get(bucket);
    if (!items || items.length === 0) continue;
    const sorted = [...items].sort((a, b) => {
      if (a.read !== b.read) return a.read ? 1 : -1;
      const rankDiff =
        priorityRank(normalizePriority(b.priority)) - priorityRank(normalizePriority(a.priority));
      if (rankDiff !== 0) return rankDiff;
      return b.createdAt.localeCompare(a.createdAt);
    });
    groups.push(
      Object.freeze({ bucket, labelKey: bucketLabelKey(bucket), items: Object.freeze(sorted) }),
    );
  }
  return Object.freeze(groups);
}
