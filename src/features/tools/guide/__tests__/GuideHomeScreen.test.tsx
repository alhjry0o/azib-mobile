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
import { useAuthStore } from '@/stores';
import { GuideHomeScreen } from '../screens/GuideHomeScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

function clientWithSession() {
  const client = createTestQueryClient();
  client.setQueryData(sessionQueryKey('demo'), { ok: true, value: makeDemoSession() });
  return client;
}

describe('GuideHomeScreen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    container = null;
    await resetShellStores();
    await act(() => {
      useAuthStore.setState({ guestActive: false, hydrated: true, challenge: null });
    });
  });

  it('creates a checklist from a template and shows real item labels', async () => {
    await render(
      <ShellProviders client={clientWithSession()}>
        <Probe />
        <GuideHomeScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('guide-empty')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('guide-template-kitchen'));
    await waitFor(() => {
      expect(screen.getByTestId('guide-active')).toBeTruthy();
    });
    expect(screen.getByTestId('guide-item-kit-pots')).toBeTruthy();
    expect(screen.getByTestId('guide-ring')).toBeTruthy();
    // No raw i18n key leaks into the rendered list.
    expect(screen.queryByText('tools:guide.items.kit.pots')).toBeNull();
    const listed = await container!.repositories.checklists.listByOwner('demo-user-test');
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      expect(listed.value.length).toBe(1);
      expect(listed.value[0]?.items.length).toBe(6);
      expect(listed.value[0]?.items.every((item) => item.state === 'needed')).toBe(true);
    }
  });

  it('cycles an item state and persists it', async () => {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <GuideHomeScreen />
      </ShellProviders>,
    );
    await fireEvent.press(screen.getByTestId('guide-template-essentials'));
    await waitFor(() => {
      expect(screen.getByTestId('guide-cycle-ess-id-docs')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('guide-cycle-ess-id-docs'));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['tools'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <GuideHomeScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('guide-item-state-ess-id-docs')).toBeTruthy();
    });
    const listed = await container!.repositories.checklists.listByOwner('demo-user-test');
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      const item = listed.value[0]?.items.find((entry) => entry.id === 'ess-id-docs');
      expect(item?.state).toBe('purchased');
    }
  });
});
