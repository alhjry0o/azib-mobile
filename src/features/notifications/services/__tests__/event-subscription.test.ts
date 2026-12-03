import { createEventBus, domainEvents, publishDomainEvent } from '@/core/events';
import { createMockNotificationRepository } from '@/repositories/mock/notification';
import { createMockNotificationProvider } from '@/providers/mock/notification';
import type { DeliveryPreferences } from '../notification-service';
import { startNotificationEvents } from '../event-subscription';

const prefs: DeliveryPreferences = {
  master: { enabled: true, assistance: true, weddings: true, marketplace: true },
  channels: {},
  extra: {},
  quiet: { enabled: false, from: '22:00', to: '07:00' },
};

describe('the single bus subscription', () => {
  afterEach(() => {
    domainEvents.clear();
  });

  it('converts a published event into a stored notification', async () => {
    const deps = {
      notifications: createMockNotificationRepository(),
      provider: createMockNotificationProvider(),
    };
    const stop = startNotificationEvents(deps, () => prefs, (key) => key);
    publishDomainEvent({
      type: 'volunteer.task_assigned',
      userId: 'u1',
      entityId: 't1',
      occurredAt: new Date().toISOString(),
      params: { kind: 'donation_delivery' },
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    const listed = await deps.notifications.list();
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      expect(listed.value.total).toBe(1);
      expect(listed.value.items[0]?.deepLink).toBe('/volunteers/tasks/t1');
    }
    stop();
  });

  it('stops delivering after unsubscribe', async () => {
    const deps = {
      notifications: createMockNotificationRepository(),
      provider: createMockNotificationProvider(),
    };
    const stop = startNotificationEvents(deps, () => prefs, (key) => key);
    stop();
    publishDomainEvent({
      type: 'system.announcement',
      userId: 'u1',
      entityId: 'a1',
      occurredAt: new Date().toISOString(),
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    const listed = await deps.notifications.list();
    if (listed.ok) expect(listed.value.total).toBe(0);
  });

  it('honours preferences read at delivery time', async () => {
    const deps = {
      notifications: createMockNotificationRepository(),
      provider: createMockNotificationProvider(),
    };
    const stop = startNotificationEvents(
      deps,
      () => ({ ...prefs, master: { ...prefs.master, enabled: false } }),
      (key) => key,
    );
    publishDomainEvent({
      type: 'system.announcement',
      userId: 'u1',
      entityId: 'a1',
      occurredAt: new Date().toISOString(),
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    const listed = await deps.notifications.list();
    if (listed.ok) expect(listed.value.total).toBe(0);
    stop();
  });

  it('publishing an unsafe payload never throws into the caller', () => {
    const bus = createEventBus();
    expect(bus.subscriberCount()).toBe(0);
    expect(() =>
      publishDomainEvent({
        type: 'system.announcement',
        userId: 'u1',
        entityId: 'a1',
        occurredAt: new Date().toISOString(),
        params: { note: 'free text' },
      }),
    ).not.toThrow();
  });
});
