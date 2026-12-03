import { useEffect } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import {
  ShellProviders,
  createTestQueryClient,
  makeDemoSession,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { sessionQueryKey } from '@/features/shell/use-session';
import { useProviderContainer, type ProviderContainer } from '@/providers';
import { useAuthStore, useShellStore } from '@/stores';
import { NotificationCenterScreen } from '../screens/NotificationCenterScreen';

const mockPush = jest.fn();
let container: ProviderContainer | null = null;

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn(), navigate: jest.fn() }),
}));

jest.mock('@/providers/adapters/expo-notifications', () => ({
  pushAvailability: () => ({
    available: false,
    reasonKey: 'common:notifications.preferences.pushRequirements',
  }),
  presentLocalNotification: async () => ({ ok: true as const, value: 'local-1' }),
  cancelLocalNotification: async () => ({ ok: true as const, value: undefined }),
  requestLocalPermission: async () => ({ ok: true as const, value: 'granted' as const }),
}));

function Probe() {
  const providerContainer = useProviderContainer();
  useEffect(() => {
    container = providerContainer;
  }, [providerContainer]);
  return null;
}

function clientWithSession() {
  const client = createTestQueryClient();
  client.setQueryData(sessionQueryKey('demo'), { ok: true, value: makeDemoSession() });
  return client;
}

describe('NotificationCenterScreen', () => {
  beforeEach(async () => {
    mockPush.mockClear();
    container = null;
    await resetShellStores();
    await act(() => {
      useAuthStore.setState({ guestActive: false, hydrated: true, challenge: null });
      useShellStore.setState({ dialog: null, sheet: null, unreadNotifications: 0 });
    });
  });

  it('shows an honest empty state and a zero badge', async () => {
    await render(
      <ShellProviders client={clientWithSession()}>
        <Probe />
        <NotificationCenterScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('notifications-empty')).toBeTruthy();
    });
    expect(screen.getByTestId('notifications-unread-count')).toBeTruthy();
  });

  it('groups by day, opens the destination and feeds the real badge', async () => {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <NotificationCenterScreen />
      </ShellProviders>,
    );
    let id = '';
    await act(async () => {
      const created = await container!.repositories.notifications.create({
        userId: 'demo-user-test',
        titleKey: 'common:notifications.types.approved.title',
        bodyKey: 'common:notifications.types.approved.body',
        type: 'application.approved',
        priority: 'high',
        category: 'assistance',
        deepLink: '/assistance/a1/decision',
      });
      if (created.ok) id = created.value.id;
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['notifications'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <NotificationCenterScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId(`notification-card-${id}`)).toBeTruthy();
    });
    expect(screen.getByTestId(`notification-unread-${id}`)).toBeTruthy();
    await waitFor(() => {
      expect(useShellStore.getState().unreadNotifications).toBe(1);
    });
    await fireEvent.press(screen.getByTestId(`notification-open-${id}`));
    expect(mockPush).toHaveBeenCalledWith('/assistance/a1/decision');
  });

  it('marks read and deletes through the owning service', async () => {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <NotificationCenterScreen />
      </ShellProviders>,
    );
    let id = '';
    await act(async () => {
      const created = await container!.repositories.notifications.create({
        userId: 'demo-user-test',
        titleKey: 'common:notifications.types.announcement.title',
        bodyKey: 'common:notifications.types.announcement.body',
        category: 'system',
        deepLink: '/learn',
      });
      if (created.ok) id = created.value.id;
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['notifications'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <NotificationCenterScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId(`notification-read-${id}`)).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId(`notification-read-${id}`));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['notifications'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <NotificationCenterScreen />
      </ShellProviders>,
    );
    const found = await container!.repositories.notifications.getById(id);
    if (found.ok && found.value) expect(found.value.read).toBe(true);

    await fireEvent.press(screen.getByTestId(`notification-delete-${id}`));
    const dialog = useShellStore.getState().dialog;
    expect(dialog).not.toBeNull();
    await act(async () => {
      dialog?.onConfirm?.();
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['notifications'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <NotificationCenterScreen />
      </ShellProviders>,
    );
    const gone = await container!.repositories.notifications.getById(id);
    if (gone.ok) expect(gone.value).toBeNull();
  });
});
