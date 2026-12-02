import type { InAppNotification } from '@/repositories/contracts/notification';
import { bucketOf, groupByDay } from '../grouping';
import {
  assertNotificationOwner,
  countUnread,
  selectOwnedNotifications,
} from '../ownership';

const NOW = new Date('2026-06-10T12:00:00.000Z');

function notification(patch: Partial<InAppNotification> = {}): InAppNotification {
  return {
    id: 'n1',
    userId: 'u1',
    titleKey: 'common:notifications.types.approved.title',
    bodyKey: 'common:notifications.types.approved.body',
    read: false,
    createdAt: '2026-06-10T08:00:00.000Z',
    updatedAt: '2026-06-10T08:00:00.000Z',
    dataOrigin: 'demo',
    ...patch,
  };
}

describe('day grouping', () => {
  it('buckets today, yesterday and earlier', () => {
    expect(bucketOf('2026-06-10T01:00:00.000Z', NOW)).toBe('today');
    expect(bucketOf('2026-06-09T23:00:00.000Z', NOW)).toBe('yesterday');
    expect(bucketOf('2026-06-01T00:00:00.000Z', NOW)).toBe('earlier');
    expect(bucketOf('nope', NOW)).toBe('earlier');
  });

  it('orders buckets and puts unread and urgent first inside a bucket', () => {
    const rows = [
      notification({ id: 'read-today', read: true }),
      notification({ id: 'low-today', priority: 'low' }),
      notification({ id: 'urgent-today', priority: 'urgent' }),
      notification({
        id: 'yesterday',
        createdAt: '2026-06-09T10:00:00.000Z',
      }),
    ];
    const groups = groupByDay(rows, NOW);
    expect(groups.map((g) => g.bucket)).toEqual(['today', 'yesterday']);
    expect(groups[0]?.items.map((n) => n.id)).toEqual([
      'urgent-today',
      'low-today',
      'read-today',
    ]);
    expect(groups[0]?.labelKey).toBe('common:notifications.groups.today');
  });

  it('returns no groups for an empty list', () => {
    expect(groupByDay([], NOW)).toEqual([]);
  });
});

describe('per-user isolation', () => {
  it('never returns another user’s notification', () => {
    const rows = [notification(), notification({ id: 'n2', userId: 'u2' })];
    expect(selectOwnedNotifications(rows, 'u1').map((n) => n.id)).toEqual(['n1']);
    expect(selectOwnedNotifications(rows, null)).toEqual([]);
    expect(countUnread(rows, 'u1')).toBe(1);
    expect(countUnread(rows, null)).toBe(0);
  });

  it('guards writes by ownership before any mutation', () => {
    expect(assertNotificationOwner(notification(), 'u1').ok).toBe(true);
    const stranger = assertNotificationOwner(notification(), 'u2');
    expect(stranger.ok).toBe(false);
    if (!stranger.ok) expect(stranger.error.meta.code).toBe('NOT_NOTIFICATION_OWNER');
    const missing = assertNotificationOwner(null, 'u1');
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.error.kind).toBe('NotFound');
    const anonymous = assertNotificationOwner(notification(), null);
    expect(anonymous.ok).toBe(false);
    if (!anonymous.ok) expect(anonymous.error.kind).toBe('Auth');
  });

  it('counts only unread owned notifications', () => {
    const rows = [
      notification(),
      notification({ id: 'n2', read: true }),
      notification({ id: 'n3', userId: 'u2' }),
    ];
    expect(countUnread(rows, 'u1')).toBe(1);
  });
});
