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
import { PlansScreen } from '../screens/PlansScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

describe('PlansScreen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    mockPush.mockClear();
    container = null;
    await resetShellStores();
    await act(() => {
      useAuthStore.setState({ guestActive: false, hydrated: true, challenge: null });
    });
  });

  it('shows the permanent estimate notice and an honest empty state', async () => {
    await render(
      <ShellProviders client={clientWithSession()}>
        <Probe />
        <PlansScreen />
      </ShellProviders>,
    );
    expect(screen.getByTestId('plans-estimate')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByTestId('plans-empty')).toBeTruthy();
    });
  });

  it('requires a name, then creates a plan and opens it', async () => {
    await render(
      <ShellProviders client={clientWithSession()}>
        <Probe />
        <PlansScreen />
      </ShellProviders>,
    );
    await fireEvent.press(screen.getByTestId('plans-create'));
    expect(screen.getByTestId('plans-name-error')).toBeTruthy();
    expect(mockPush).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByTestId('plans-name'), 'Budget option');
    await fireEvent.press(screen.getByTestId('plans-create'));
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalled();
    });
    const listed = await container!.repositories.budgetPlans.listByOwner('demo-user-test');
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      expect(listed.value.length).toBe(1);
      expect(listed.value[0]?.name).toBe('Budget option');
      expect(mockPush).toHaveBeenCalledWith(`/tools/calculator/${listed.value[0]?.id ?? ''}`);
    }
  });

  it('renders a saved plan with its ring and totals', async () => {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <PlansScreen />
      </ShellProviders>,
    );
    let planId = '';
    await act(async () => {
      const created = await container!.repositories.budgetPlans.create({
        ownerId: 'demo-user-test',
        name: 'Seeded plan',
        lines: [{ id: 'l1', category: 'housing', label: 'Rent', amount: 600000 }],
        savedAmount: 250000,
      });
      if (created.ok) planId = created.value.id;
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['tools'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <PlansScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId(`plan-card-${planId}`)).toBeTruthy();
    });
    expect(screen.getByTestId(`plan-ring-${planId}`)).toBeTruthy();
    await fireEvent.press(screen.getByTestId(`plan-open-${planId}`));
    expect(mockPush).toHaveBeenCalledWith(`/tools/calculator/${planId}`);
  });
});
