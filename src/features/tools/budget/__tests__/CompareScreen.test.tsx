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
import { CompareScreen } from '../screens/CompareScreen';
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

describe('CompareScreen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    container = null;
    await resetShellStores();
    await act(() => {
      useAuthStore.setState({ guestActive: false, hydrated: true, challenge: null });
    });
  });

  it('asks for two plans and then renders a side-by-side result', async () => {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <CompareScreen />
      </ShellProviders>,
    );
    const ids: string[] = [];
    await act(async () => {
      const repo = container!.repositories.budgetPlans;
      const a = await repo.create({
        ownerId: 'demo-user-test',
        name: 'Plan A',
        lines: [{ id: 'a1', category: 'housing', label: 'Rent', amount: 1000000 }],
        savedAmount: 250000,
      });
      const b = await repo.create({
        ownerId: 'demo-user-test',
        name: 'Plan B',
        lines: [{ id: 'b1', category: 'housing', label: 'Rent', amount: 850000 }],
        savedAmount: 250000,
      });
      if (a.ok) ids.push(a.value.id);
      if (b.ok) ids.push(b.value.id);
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['tools'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <CompareScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId(`compare-option-${ids[0] ?? ''}`)).toBeTruthy();
    });
    expect(screen.getByTestId('compare-need-two')).toBeTruthy();

    await fireEvent.press(screen.getByTestId(`compare-option-${ids[0] ?? ''}`));
    expect(screen.getByTestId('compare-need-two')).toBeTruthy();
    await fireEvent.press(screen.getByTestId(`compare-option-${ids[1] ?? ''}`));
    await waitFor(() => {
      expect(screen.getByTestId('compare-result')).toBeTruthy();
    });
    expect(screen.getByTestId('compare-spread')).toBeTruthy();
    expect(screen.getByTestId(`compare-col-${ids[0] ?? ''}`)).toBeTruthy();
    expect(screen.getByTestId(`compare-col-${ids[1] ?? ''}`)).toBeTruthy();

    await fireEvent.press(screen.getByTestId('compare-clear'));
    await waitFor(() => {
      expect(screen.getByTestId('compare-need-two')).toBeTruthy();
    });
    expect(screen.queryByTestId('compare-result')).toBeNull();
  });

  it('shows an honest empty state with no plans', async () => {
    await render(
      <ShellProviders client={clientWithSession()}>
        <Probe />
        <CompareScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('compare-empty')).toBeTruthy();
    });
    expect(screen.getByTestId('compare-estimate')).toBeTruthy();
  });
});
