import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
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

function clientWithSession() {
  const client = createTestQueryClient();
  client.setQueryData(sessionQueryKey('demo'), { ok: true, value: makeDemoSession() });
  return client;
}

describe('GuideHomeScreen custom items and links', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    mockPush.mockClear();
    container = null;
    await resetShellStores();
    await act(() => {
      useAuthStore.setState({ guestActive: false, hydrated: true, challenge: null });
    });
  });

  async function setup() {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <GuideHomeScreen />
      </ShellProviders>,
    );
    await act(async () => {
      await container!.repositories.budgetPlans.create({
        ownerId: 'demo-user-test',
        name: 'Link plan',
        lines: [{ id: 'line-1', category: 'furniture', label: 'Wardrobe', amount: 200000 }],
        savedAmount: 0,
      });
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['tools'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <GuideHomeScreen />
      </ShellProviders>,
    );
    await fireEvent.press(screen.getByTestId('guide-template-furniture'));
    await waitFor(() => {
      expect(screen.getByTestId('guide-active')).toBeTruthy();
    });
    return { client, view };
  }

  it('validates then adds a custom item and persists it', async () => {
    const { client, view } = await setup();
    await fireEvent.press(screen.getByTestId('guide-add-custom'));
    expect(screen.getByTestId('guide-custom-error')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('guide-custom-label'), 'Extra shelf');
    await fireEvent.press(screen.getByTestId('guide-add-custom'));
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
      expect(screen.getByTestId('guide-active')).toBeTruthy();
    });
    const listed = await container!.repositories.checklists.listByOwner('demo-user-test');
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      const items = listed.value[0]?.items ?? [];
      expect(items.some((item) => item.label === 'Extra shelf')).toBe(true);
      expect(items.length).toBe(7);
    }
  });

  it('links an item to an owned budget line and unlinks it', async () => {
    const { client, view } = await setup();
    await fireEvent.press(screen.getByTestId('guide-select-fur-wardrobe'));
    await waitFor(() => {
      expect(screen.getByTestId('guide-item-tools')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('guide-link-line-1'));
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
      expect(screen.getByTestId('guide-item-tools')).toBeTruthy();
    });
    const linked = await container!.repositories.checklists.listByOwner('demo-user-test');
    if (linked.ok) {
      const item = linked.value[0]?.items.find((entry) => entry.id === 'fur-wardrobe');
      expect(item?.budgetLineId).toBe('line-1');
    }
    await fireEvent.press(screen.getByTestId('guide-unlink'));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['tools'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <GuideHomeScreen />
      </ShellProviders>,
    );
    const unlinked = await container!.repositories.checklists.listByOwner('demo-user-test');
    if (unlinked.ok) {
      const item = unlinked.value[0]?.items.find((entry) => entry.id === 'fur-wardrobe');
      expect(item?.budgetLineId).toBeNull();
    }
  });

  it('navigates to Souk and offers with an internal q parameter', async () => {
    await setup();
    await fireEvent.press(screen.getByTestId('guide-select-fur-wardrobe'));
    await waitFor(() => {
      expect(screen.getByTestId('guide-search-souk')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('guide-search-souk'));
    expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('/souk?q='));
    await fireEvent.press(screen.getByTestId('guide-search-offers'));
    expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('/partners?q='));
  });

  it('removes a selected item', async () => {
    const { client, view } = await setup();
    await fireEvent.press(screen.getByTestId('guide-select-fur-sofa'));
    await waitFor(() => {
      expect(screen.getByTestId('guide-remove-item')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('guide-remove-item'));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['tools'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <GuideHomeScreen />
      </ShellProviders>,
    );
    const listed = await container!.repositories.checklists.listByOwner('demo-user-test');
    if (listed.ok) {
      expect(listed.value[0]?.items.some((item) => item.id === 'fur-sofa')).toBe(false);
    }
  });
});
