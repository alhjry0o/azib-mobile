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
import { PlanEditorScreen } from '../screens/PlanEditorScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';

let mockPlanId = '';
let container: ProviderContainer | null = null;

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), navigate: jest.fn() }),
  useLocalSearchParams: () => ({ planId: mockPlanId }),
}));

jest.mock('@/components/ui/form/Select', () => ({
  Select: ({
    value,
    onChange,
    options,
    testID,
  }: {
    value: string | null;
    onChange: (v: string) => void;
    options: readonly { value: string; label: string }[];
    testID?: string;
  }) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Pressable, Text } = require('react-native');
    const first = options[0];
    return (
      <Pressable testID={testID} onPress={() => first && onChange(first.value)}>
        <Text>{value ?? 'none'}</Text>
      </Pressable>
    );
  },
}));

jest.mock('@/components/ui/form/DatePicker', () => ({
  DatePicker: ({
    onChange,
    testID,
  }: {
    onChange: (d: Date | null) => void;
    testID?: string;
  }) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Pressable, Text } = require('react-native');
    return (
      <Pressable testID={testID} onPress={() => onChange(new Date('2027-06-01T00:00:00.000Z'))}>
        <Text>pick</Text>
      </Pressable>
    );
  },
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

async function seed(ownerId: string): Promise<string> {
  const created = await container!.repositories.budgetPlans.create({
    ownerId,
    name: 'Editor plan',
    lines: [
      { id: 'l1', category: 'housing', label: 'Rent', amount: 600000 },
      { id: 'l2', category: 'gold', label: 'Gold', amount: 400000 },
    ],
    savedAmount: 250000,
  });
  if (!created.ok) throw new Error('setup failed');
  return created.value.id;
}

describe('PlanEditorScreen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    mockPlanId = '';
    container = null;
    await resetShellStores();
    await act(() => {
      useAuthStore.setState({ guestActive: false, hydrated: true, challenge: null });
    });
  });

  async function setup(ownerId = 'demo-user-test') {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <PlanEditorScreen />
      </ShellProviders>,
    );
    await act(async () => {
      mockPlanId = await seed(ownerId);
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['tools'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <PlanEditorScreen />
      </ShellProviders>,
    );
    return { client, view };
  }

  it('renders totals, bars and the permanent estimate notice', async () => {
    await setup();
    await waitFor(() => {
      expect(screen.getByTestId('editor-totals')).toBeTruthy();
    });
    expect(screen.getByTestId('editor-estimate')).toBeTruthy();
    expect(screen.getByTestId('editor-ring')).toBeTruthy();
    expect(screen.getByTestId('editor-bars-bar-housing')).toBeTruthy();
    expect(screen.getByTestId('editor-no-target')).toBeTruthy();
    expect(screen.getByTestId('editor-saved-preview')).toBeTruthy();
  });

  it('computes the monthly amount after a target date is set', async () => {
    const { client, view } = await setup();
    await waitFor(() => {
      expect(screen.getByTestId('editor-totals')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('editor-target'));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['tools'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <PlanEditorScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('editor-monthly')).toBeTruthy();
    });
    const found = await container!.repositories.budgetPlans.getById(mockPlanId);
    if (found.ok && found.value) expect(found.value.targetDate).toBeTruthy();
  });

  it('validates then adds a custom line and persists it', async () => {
    const { client, view } = await setup();
    await waitFor(() => {
      expect(screen.getByTestId('editor-add-form')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('editor-add'));
    expect(screen.getByTestId('editor-label-error')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('editor-label'), 'Tailoring');
    await fireEvent.press(screen.getByTestId('editor-add'));
    expect(screen.getByTestId('editor-amount-error')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('editor-amount'), '25000');
    await fireEvent.press(screen.getByTestId('editor-add'));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['tools'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <PlanEditorScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('editor-remaining')).toBeTruthy();
    });
    const found = await container!.repositories.budgetPlans.getById(mockPlanId);
    expect(found.ok).toBe(true);
    if (found.ok && found.value) {
      expect(found.value.lines.length).toBe(3);
      expect(found.value.lines.some((line) => line.label === 'Tailoring')).toBe(true);
    }
  });

  it('never projects another owner’s plan', async () => {
    await setup('someone-else');
    await waitFor(() => {
      expect(screen.getByTestId('editor-forbidden')).toBeTruthy();
    });
    expect(screen.queryByTestId('editor-totals')).toBeNull();
  });
});
