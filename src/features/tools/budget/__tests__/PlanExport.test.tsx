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
import { PlanEditorScreen } from '../screens/PlanEditorScreen';

let mockPlanId = '';
let container: ProviderContainer | null = null;
const mockSave = jest.fn(async (_fileName: string, _content: string, _options?: unknown) => ({
  ok: true as const,
  value: { uri: 'file://plan.json', shared: true },
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), navigate: jest.fn() }),
  useLocalSearchParams: () => ({ planId: mockPlanId }),
}));

jest.mock('@/components/ui/form/Select', () => ({
  Select: () => null,
}));

jest.mock('@/components/ui/form/DatePicker', () => ({
  DatePicker: () => null,
}));

jest.mock('@/features/settings/export-file', () => ({
  saveAndShareTextFile: (fileName: string, content: string, options?: unknown) =>
    mockSave(fileName, content, options),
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

describe('PlanEditorScreen export', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    mockPlanId = '';
    container = null;
    mockSave.mockClear();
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
        <PlanEditorScreen />
      </ShellProviders>,
    );
    await act(async () => {
      const created = await container!.repositories.budgetPlans.create({
        ownerId: 'demo-user-test',
        name: 'Export plan',
        lines: [{ id: 'l1', category: 'housing', label: 'Rent', amount: 600000 }],
        savedAmount: 100000,
      });
      if (created.ok) mockPlanId = created.value.id;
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
    await waitFor(() => {
      expect(screen.getByTestId('editor-export')).toBeTruthy();
    });
    return { client, view };
  }

  it('exports JSON locally and confirms honestly', async () => {
    await setup();
    await fireEvent.press(screen.getByTestId('editor-export-json'));
    await waitFor(() => {
      expect(screen.getByTestId('editor-export-done')).toBeTruthy();
    });
    expect(mockSave).toHaveBeenCalledTimes(1);
    const call = mockSave.mock.calls[0];
    expect(String(call?.[0]).endsWith('.json')).toBe(true);
    expect(String(call?.[1])).toContain('user-entered-estimates');
  });

  it('exports CSV locally', async () => {
    await setup();
    await fireEvent.press(screen.getByTestId('editor-export-csv'));
    await waitFor(() => {
      expect(screen.getByTestId('editor-export-done')).toBeTruthy();
    });
    const call = mockSave.mock.calls[0];
    expect(String(call?.[0]).endsWith('.csv')).toBe(true);
    expect(String(call?.[1]).startsWith('label,category,amount')).toBe(true);
  });

  it('shows a real error message when the boundary fails', async () => {
    await setup();
    mockSave.mockResolvedValueOnce({ ok: false as never, value: undefined as never });
    await fireEvent.press(screen.getByTestId('editor-export-json'));
    await waitFor(() => {
      expect(screen.getByTestId('editor-export-error')).toBeTruthy();
    });
    expect(screen.queryByTestId('editor-export-done')).toBeNull();
  });
});
