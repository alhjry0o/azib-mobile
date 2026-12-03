import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import {
  ShellProviders,
  createTestQueryClient,
  makeDemoSession,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { sessionQueryKey } from '@/features/shell/use-session';
import { useAuthStore, useSettingsStore } from '@/stores';
import { NotificationPreferencesScreen } from '../screens/NotificationPreferencesScreen';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), navigate: jest.fn() }),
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

function clientWithSession() {
  const client = createTestQueryClient();
  client.setQueryData(sessionQueryKey('demo'), { ok: true, value: makeDemoSession() });
  return client;
}

describe('NotificationPreferencesScreen', () => {
  beforeEach(async () => {
    await resetShellStores();
    await act(() => {
      useAuthStore.setState({ guestActive: false, hydrated: true, challenge: null });
      useSettingsStore.setState({
        notifications: { enabled: true, assistance: true, weddings: true, marketplace: false },
        notificationChannels: {},
        notificationExtraCategories: {},
        quietHours: { enabled: false, from: '22:00', to: '07:00' },
        hydrated: true,
      });
    });
  });

  it('states honestly that remote push is not connected', async () => {
    await render(
      <ShellProviders client={clientWithSession()}>
        <NotificationPreferencesScreen />
      </ShellProviders>,
    );
    expect(screen.getByTestId('prefs-push-status-badge')).toBeTruthy();
    expect(screen.getByTestId('prefs-push-status-reason')).toBeTruthy();
  });

  it('writes a channel switch and a new category to the store', async () => {
    await render(
      <ShellProviders client={clientWithSession()}>
        <NotificationPreferencesScreen />
      </ShellProviders>,
    );
    await fireEvent(screen.getByTestId('prefs-push-assistance'), 'valueChange', true);
    await waitFor(() => {
      expect(useSettingsStore.getState().notificationChannels.assistance?.push).toBe(true);
    });
    await fireEvent(screen.getByTestId('prefs-category-learn'), 'valueChange', true);
    await waitFor(() => {
      expect(useSettingsStore.getState().notificationExtraCategories.learn).toBe(true);
    });
    expect(useSettingsStore.getState().notifications.assistance).toBe(true);
  });

  it('flags an invalid quiet-hours value and accepts a valid one', async () => {
    await render(
      <ShellProviders client={clientWithSession()}>
        <NotificationPreferencesScreen />
      </ShellProviders>,
    );
    await fireEvent.changeText(screen.getByTestId('prefs-quiet-from'), 'noon');
    await waitFor(() => {
      expect(screen.getByTestId('prefs-quiet-invalid')).toBeTruthy();
    });
    await fireEvent.changeText(screen.getByTestId('prefs-quiet-from'), '23:30');
    await waitFor(() => {
      expect(screen.queryByTestId('prefs-quiet-invalid')).toBeNull();
    });
    expect(useSettingsStore.getState().quietHours.from).toBe('23:30');
  });
});
