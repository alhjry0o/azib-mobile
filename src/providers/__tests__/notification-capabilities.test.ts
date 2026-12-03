import { createMockNotificationProvider } from '@/providers/mock/notification';
import { createNotConnectedNotificationProvider } from '@/providers/not-connected';

jest.mock('@/providers/adapters/expo-notifications', () => ({
  pushAvailability: () => ({
    available: false,
    reasonKey: 'common:notifications.preferences.pushRequirements',
  }),
  presentLocalNotification: async () => ({ ok: true as const, value: 'local-1' }),
  cancelLocalNotification: async () => ({ ok: true as const, value: undefined }),
  requestLocalPermission: async () => ({ ok: true as const, value: 'granted' as const }),
}));

describe('notification capability parity (P16.2)', () => {
  it('declares the same capabilities in mock and not-connected', () => {
    const mock = createMockNotificationProvider();
    const stub = createNotConnectedNotificationProvider();
    expect([...mock.capabilities].sort()).toEqual([...stub.capabilities].sort());
    for (const capability of mock.capabilities) {
      expect(typeof (mock as unknown as Record<string, unknown>)[capability]).toBe('function');
      expect(typeof (stub as unknown as Record<string, unknown>)[capability]).toBe('function');
    }
  });

  it('never claims a push token in either adapter', async () => {
    const mock = await createMockNotificationProvider().getPushToken();
    expect(mock.ok).toBe(false);
    if (!mock.ok) expect(mock.error.kind).toBe('NotConnected');
    const stub = await createNotConnectedNotificationProvider().getPushToken();
    expect(stub.ok).toBe(false);
    if (!stub.ok) expect(stub.error.kind).toBe('NotConnected');
  });

  it('keeps the legacy scheduling log working', async () => {
    const provider = createMockNotificationProvider();
    const scheduled = await provider.scheduleLocal({ title: 't', body: 'b' }, 5);
    expect(scheduled.ok).toBe(true);
    expect(provider.__scheduled().length).toBe(1);
  });
});
