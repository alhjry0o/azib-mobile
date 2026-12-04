import { useEffect } from 'react';
import { act, render } from '@testing-library/react-native';
import { domainEvents, publishDomainEvent } from '@/core/events';
import {
  ShellProviders,
  createTestQueryClient,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { useProviderContainer, type ProviderContainer } from '@/providers';
import { useAppModeStore, useSettingsStore } from '@/stores';
import { NotificationEventsHost } from '../components/NotificationEventsHost';

let container: ProviderContainer | null = null;

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), navigate: jest.fn() }),
}));

function Probe() {
  const providerContainer = useProviderContainer();
  useEffect(() => {
    container = providerContainer;
  }, [providerContainer]);
  return null;
}

function announce(entityId: string): void {
  publishDomainEvent({
    type: 'system.announcement',
    userId: 'u1',
    entityId,
    occurredAt: new Date().toISOString(),
  });
}

async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe('NotificationEventsHost', () => {
  beforeEach(async () => {
    container = null;
    await resetShellStores();
    await act(() => {
      useAppModeStore.setState({ mode: 'demo', hydrated: true });
      useSettingsStore.setState({
        notifications: { enabled: true, assistance: true, weddings: true, marketplace: true },
        notificationChannels: {},
        notificationExtraCategories: {},
        quietHours: { enabled: false, from: '22:00', to: '07:00' },
        hydrated: true,
      });
    });
  });

  afterEach(() => {
    domainEvents.clear();
  });

  it('delivers a published event exactly once', async () => {
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <Probe />
        <NotificationEventsHost />
      </ShellProviders>,
    );
    announce('a1');
    await flush();
    const listed = await container!.repositories.notifications.list();
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      expect(listed.value.total).toBe(1);
      expect(listed.value.items[0]?.deepLink).toBe('/learn');
    }
  });

  it('unsubscribes on unmount so nothing is delivered afterwards', async () => {
    const view = await render(
      <ShellProviders client={createTestQueryClient()}>
        <Probe />
        <NotificationEventsHost />
      </ShellProviders>,
    );
    await view.unmount();
    announce('a2');
    await flush();
    const listed = await container!.repositories.notifications.list();
    if (listed.ok) expect(listed.value.total).toBe(0);
  });

  it('never subscribes in backend mode', async () => {
    await act(() => {
      useAppModeStore.setState({ mode: 'backend', hydrated: true });
    });
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <Probe />
        <NotificationEventsHost />
      </ShellProviders>,
    );
    announce('a3');
    await flush();
    const listed = await container!.repositories.notifications.list();
    if (listed.ok) expect(listed.value.total).toBe(0);
  });

  it('honours a disabled master switch read at delivery time', async () => {
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <Probe />
        <NotificationEventsHost />
      </ShellProviders>,
    );
    await act(() => {
      useSettingsStore.getState().setNotificationsEnabled(false);
    });
    announce('a4');
    await flush();
    const listed = await container!.repositories.notifications.list();
    if (listed.ok) expect(listed.value.total).toBe(0);
  });
});
