import { createMockNotificationRepository } from '@/repositories/mock/notification';
import { createMockNotificationProvider } from '@/providers/mock/notification';
import type { DomainEvent } from '@/core/events';
import {
  deleteNotification,
  deliverEvent,
  listOwnedGroups,
  markNotificationRead,
  safeDeepLink,
  unreadCount,
} from '../notification-service';
import type { DeliveryPreferences } from '../notification-service';

jest.mock('@/providers/adapters/expo-notifications', () => ({
  pushAvailability: () => ({
    available: false,
    reasonKey: 'common:notifications.preferences.pushRequirements',
  }),
  presentLocalNotification: async () => ({ ok: true as const, value: 'local-1' }),
  cancelLocalNotification: async () => ({ ok: true as const, value: undefined }),
  requestLocalPermission: async () => ({ ok: true as const, value: 'granted' as const }),
}));

const NOW = new Date('2026-06-10T12:00:00.000Z');
const translate = (key: string): string => key;

function setup() {
  return {
    notifications: createMockNotificationRepository(),
    provider: createMockNotificationProvider(),
  };
}

function prefs(patch: Partial<DeliveryPreferences> = {}): DeliveryPreferences {
  return {
    master: { enabled: true, assistance: true, weddings: true, marketplace: true },
    channels: {},
    extra: {},
    quiet: { enabled: false, from: '22:00', to: '07:00' },
    ...patch,
  };
}

function event(patch: Partial<DomainEvent> = {}): DomainEvent {
  return {
    type: 'application.approved',
    userId: 'u1',
    entityId: 'a1',
    occurredAt: '2026-06-10T11:00:00.000Z',
    ...patch,
  };
}

describe('deliverEvent', () => {
  it('creates an in-app notification with the registered destination', async () => {
    const deps = setup();
    const result = await deliverEvent(deps, event(), prefs(), NOW, translate);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.inApp).toBe(true);
    expect(result.value.notification?.deepLink).toBe('/assistance/a1/decision');
    const listed = await deps.notifications.list();
    if (listed.ok) expect(listed.value.total).toBe(1);
  });

  it('never puts a name, amount or phone into the notification', async () => {
    const deps = setup();
    const result = await deliverEvent(deps, event(), prefs(), NOW, translate);
    if (!result.ok) throw new Error('setup failed');
    const serialized = JSON.stringify(result.value.notification);
    expect(serialized).not.toContain('requestedAmount');
    expect(serialized).not.toContain('applicantId');
    expect(serialized).not.toContain('+967');
  });

  it('suppresses delivery when the category is disabled', async () => {
    const deps = setup();
    const result = await deliverEvent(
      deps,
      event(),
      prefs({ master: { enabled: true, assistance: false, weddings: true, marketplace: true } }),
      NOW,
      translate,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.suppressed).toBe(true);
    expect(result.value.notification).toBeNull();
    const listed = await deps.notifications.list();
    if (listed.ok) expect(listed.value.total).toBe(0);
  });

  it('reports push as attempted but not delivered, with an honest reason', async () => {
    const deps = setup();
    const result = await deliverEvent(
      deps,
      event(),
      prefs({ channels: { assistance: { inApp: true, push: true } } }),
      NOW,
      translate,
    );
    if (!result.ok) throw new Error('setup failed');
    expect(result.value.pushAttempted).toBe(true);
    expect(result.value.pushDelivered).toBe(false);
    expect(result.value.pushReasonKey).toBe('common:notifications.preferences.pushRequirements');
  });

  it('mutes the local banner during quiet hours but keeps the in-app record', async () => {
    const deps = setup();
    const result = await deliverEvent(
      deps,
      event(),
      prefs({ quiet: { enabled: true, from: '00:00', to: '23:59' } }),
      NOW,
      translate,
    );
    if (!result.ok) throw new Error('setup failed');
    expect(result.value.inApp).toBe(true);
    expect(result.value.localPresented).toBe(false);
  });

  it('lets an urgent event bypass the quiet mute', async () => {
    const deps = setup();
    const result = await deliverEvent(
      deps,
      event({ type: 'wedding.date_changed', entityId: 'w1' }),
      prefs({ quiet: { enabled: true, from: '00:00', to: '23:59' } }),
      NOW,
      translate,
    );
    if (!result.ok) throw new Error('setup failed');
    expect(result.value.localPresented).toBe(true);
  });

  it('refuses an unregistered event type', async () => {
    const deps = setup();
    const result = await deliverEvent(
      deps,
      event({ type: 'made.up' as never }),
      prefs(),
      NOW,
      translate,
    );
    expect(result.ok).toBe(false);
  });
});

describe('ownership before mutation', () => {
  it('lists and counts only the owner’s notifications', async () => {
    const deps = setup();
    await deps.notifications.create({ userId: 'u1', titleKey: 't', bodyKey: 'b' });
    await deps.notifications.create({ userId: 'u2', titleKey: 't', bodyKey: 'b' });
    const groups = await listOwnedGroups(deps, 'u1', NOW);
    expect(groups.ok).toBe(true);
    if (groups.ok) {
      const total = groups.value.reduce((sum, group) => sum + group.items.length, 0);
      expect(total).toBe(1);
    }
    const count = await unreadCount(deps, 'u1');
    if (count.ok) expect(count.value).toBe(1);
    const anonymous = await unreadCount(deps, null);
    if (anonymous.ok) expect(anonymous.value).toBe(0);
  });

  it('refuses markRead and delete for another user', async () => {
    const deps = setup();
    const created = await deps.notifications.create({ userId: 'u1', titleKey: 't', bodyKey: 'b' });
    if (!created.ok) throw new Error('setup failed');
    const denied = await markNotificationRead(deps, created.value.id, 'u2');
    expect(denied.ok).toBe(false);
    if (!denied.ok) expect(denied.error.meta.code).toBe('NOT_NOTIFICATION_OWNER');
    const removed = await deleteNotification(deps, created.value.id, 'u2');
    expect(removed.ok).toBe(false);
    const still = await deps.notifications.getById(created.value.id);
    if (still.ok) expect(still.value).not.toBeNull();
    const owned = await markNotificationRead(deps, created.value.id, 'u1');
    expect(owned.ok).toBe(true);
  });

  it('only opens internal allowlisted destinations', async () => {
    const deps = setup();
    const created = await deps.notifications.create({
      userId: 'u1',
      titleKey: 't',
      bodyKey: 'b',
      deepLink: '/learn',
    });
    if (!created.ok) throw new Error('setup failed');
    expect(safeDeepLink(created.value)).toBe('/learn');
    expect(safeDeepLink({ ...created.value, deepLink: 'https://evil.test' })).toBeNull();
    expect(safeDeepLink({ ...created.value, deepLink: null })).toBeNull();
  });
});
