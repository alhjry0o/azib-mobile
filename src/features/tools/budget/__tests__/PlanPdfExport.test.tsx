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

const mockPdf = jest.fn(async (_content: unknown) => ({
  ok: true as const,
  value: { uri: 'file://plan.pdf', shared: true },
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), navigate: jest.fn() }),
  useLocalSearchParams: () => ({ planId: mockPlanId }),
}));

jest.mock('@/components/ui/form/Select', () => ({ Select: () => null }));
jest.mock('@/components/ui/form/DatePicker', () => ({ DatePicker: () => null }));

jest.mock('../../services/pdf-service', () => ({
  exportPlanPdf: (content: unknown) => mockPdf(content),
}));

jest.mock('@/features/settings/export-file', () => ({
  saveAndShareTextFile: async () => ({
    ok: true as const,
    value: { uri: 'file://plan.json', shared: true },
  }),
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

describe('PlanEditorScreen PDF export', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    mockPlanId = '';
    container = null;
    mockPdf.mockClear();
    mockPdf.mockImplementation(async () => ({
      ok: true as const,
      value: { uri: 'file://plan.pdf', shared: true },
    }));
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
        name: 'PDF plan',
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
      expect(screen.getByTestId('editor-export-pdf')).toBeTruthy();
    });
    return { client, view };
  }

  it('always shows the device-verification note', async () => {
    await setup();
    expect(screen.getByTestId('editor-export-pdf-device-note')).toBeTruthy();
  });

  it('exports a PDF with translated, pre-formatted content', async () => {
    await setup();
    await fireEvent.press(screen.getByTestId('editor-export-pdf'));
    await waitFor(() => {
      expect(screen.getByTestId('editor-export-done')).toBeTruthy();
    });
    expect(mockPdf).toHaveBeenCalledTimes(1);
    const sent = mockPdf.mock.calls[0]?.[0] as {
      title: string;
      lines: readonly { label: string; amount: string }[];
    };
    expect(sent.title).toBe('PDF plan');
    expect(sent.lines.length).toBe(1);
    expect(typeof sent.lines[0]?.amount).toBe('string');
  });

  it('shows the specific web-unsupported message', async () => {
    await setup();
    mockPdf.mockImplementation(async () => ({
      ok: false as never,
      value: undefined as never,
      error: { kind: 'Unknown', meta: { code: 'PDF_WEB_UNSUPPORTED' } } as never,
    }));
    await fireEvent.press(screen.getByTestId('editor-export-pdf'));
    await waitFor(() => {
      expect(screen.getByTestId('editor-export-error')).toBeTruthy();
    });
    expect(screen.queryByTestId('editor-export-done')).toBeNull();
  });

  it('shows a generic PDF failure message for other errors', async () => {
    await setup();
    mockPdf.mockImplementation(async () => ({
      ok: false as never,
      value: undefined as never,
      error: { kind: 'Unknown', meta: { code: 'FONT_EMPTY' } } as never,
    }));
    await fireEvent.press(screen.getByTestId('editor-export-pdf'));
    await waitFor(() => {
      expect(screen.getByTestId('editor-export-error')).toBeTruthy();
    });
    expect(screen.queryByTestId('editor-export-done')).toBeNull();
  });
});
