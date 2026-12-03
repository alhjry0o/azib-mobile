import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import {
  ShellProviders,
  createTestQueryClient,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { useProviderContainer, type ProviderContainer } from '@/providers';
import { useAppModeStore, useSettingsStore } from '@/stores';
import { UnifiedSearchScreen } from '../screens/UnifiedSearchScreen';

const mockPush = jest.fn();
let container: ProviderContainer | null = null;

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn(), navigate: jest.fn() }),
}));

function Probe() {
  const providerContainer = useProviderContainer();
  useEffect(() => {
    container = providerContainer;
  }, [providerContainer]);
  return null;
}

describe('UnifiedSearchScreen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    mockPush.mockClear();
    container = null;
    await resetShellStores();
    await act(() => {
      useSettingsStore.setState({ searchHistory: [] });
    });
  });

  it('starts idle and states the privacy boundary', async () => {
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <Probe />
        <UnifiedSearchScreen />
      </ShellProviders>,
    );
    expect(screen.getByTestId('search-idle')).toBeTruthy();
    expect(screen.getByTestId('search-type-partners')).toBeTruthy();
    expect(screen.queryByTestId('search-type-applications')).toBeNull();
  });

  it('finds a partner after debounce and opens its route', async () => {
    const client = createTestQueryClient();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <UnifiedSearchScreen />
      </ShellProviders>,
    );
    let id = '';
    await act(async () => {
      const created = await container!.repositories.partners.create({
        displayName: 'Nour Hall',
        category: 'halls',
      });
      if (created.ok) id = created.value.id;
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['search'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <UnifiedSearchScreen />
      </ShellProviders>,
    );
    await fireEvent.changeText(screen.getByTestId('search-input'), 'Nour');
    await waitFor(
      () => {
        expect(screen.getByTestId(`search-result-partners-${id}`)).toBeTruthy();
      },
      { timeout: 3000 },
    );
    await fireEvent.press(screen.getByTestId(`search-open-${id}`));
    expect(mockPush).toHaveBeenCalledWith(`/partners/${id}`);
  });

  it('stores a committed term and clears the history', async () => {
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <Probe />
        <UnifiedSearchScreen />
      </ShellProviders>,
    );
    await fireEvent.changeText(screen.getByTestId('search-input'), 'قاعة'); // i18n-allow-arabic
    await fireEvent(screen.getByTestId('search-input'), 'submitEditing');
    await waitFor(() => {
      expect(screen.getByTestId('search-history')).toBeTruthy();
    });
    expect(useSettingsStore.getState().searchHistory.length).toBe(1);
    await fireEvent.press(screen.getByTestId('search-clear-history'));
    await waitFor(() => {
      expect(screen.queryByTestId('search-history')).toBeNull();
    });
    expect(useSettingsStore.getState().searchHistory).toEqual([]);
  });

  it('shows NotConnected in backend mode', async () => {
    await act(() => {
      useAppModeStore.setState({ mode: 'backend', hydrated: true });
    });
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <Probe />
        <UnifiedSearchScreen />
      </ShellProviders>,
    );
    expect(screen.queryByTestId('search-input')).toBeNull();
    expect(screen.getByTestId('search-screen')).toBeTruthy();
  });
});
