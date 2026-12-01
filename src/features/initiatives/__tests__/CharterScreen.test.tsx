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
import { CHARTER_CLAUSES, MARRIAGE_FACILITATION_KEY } from '../state/charter';
import { CharterScreen } from '../screens/CharterScreen';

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

describe('CharterScreen', () => {
  beforeEach(async () => {
    container = null;
    await resetShellStores();
    await act(() => {
      useAuthStore.setState({ guestActive: false, hydrated: true, challenge: null });
      useShellStore.setState({ dialog: null, sheet: null });
    });
  });

  async function setup() {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <CharterScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('charter-clauses')).toBeTruthy();
    });
    return { client, view };
  }

  it('states the no-scoring rule and suppresses a small total', async () => {
    await setup();
    expect(screen.getByTestId('charter-no-scoring')).toBeTruthy();
    expect(screen.getByTestId('charter-total-suppressed')).toBeTruthy();
    expect(screen.getByTestId('charter-names-empty')).toBeTruthy();
  });

  it('requires every clause before committing, then persists the commitment', async () => {
    const { client, view } = await setup();
    expect(screen.getByTestId('charter-commit').props.accessibilityState.disabled).toBe(true);
    for (const clause of CHARTER_CLAUSES) {
      await fireEvent.press(screen.getByTestId(`charter-clause-${clause}`));
    }
    await fireEvent.press(screen.getByTestId('charter-commit'));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['initiatives'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <CharterScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('charter-committed')).toBeTruthy();
    });
    const listed = await container!.repositories.initiatives.listByInitiative(
      MARRIAGE_FACILITATION_KEY,
    );
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      expect(listed.value.length).toBe(1);
      expect(listed.value[0]?.nameDisplayConsent).toBe(false);
    }
  });

  it('name consent is separate and withdrawal revokes it', async () => {
    const { client, view } = await setup();
    for (const clause of CHARTER_CLAUSES) {
      await fireEvent.press(screen.getByTestId(`charter-clause-${clause}`));
    }
    await fireEvent.press(screen.getByTestId('charter-commit'));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['initiatives'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <CharterScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('charter-name-consent')).toBeTruthy();
    });
    await fireEvent(screen.getByTestId('charter-name-consent'), 'valueChange', true);
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['initiatives'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <CharterScreen />
      </ShellProviders>,
    );
    const granted = await container!.repositories.initiatives.listByInitiative(
      MARRIAGE_FACILITATION_KEY,
    );
    if (granted.ok) expect(granted.value[0]?.nameDisplayConsent).toBe(true);

    await fireEvent.press(screen.getByTestId('charter-withdraw'));
    const dialog = useShellStore.getState().dialog;
    expect(dialog).not.toBeNull();
    await act(async () => {
      dialog?.onConfirm?.();
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['initiatives'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <CharterScreen />
      </ShellProviders>,
    );
    const withdrawn = await container!.repositories.initiatives.listByInitiative(
      MARRIAGE_FACILITATION_KEY,
    );
    if (withdrawn.ok) {
      expect(withdrawn.value[0]?.withdrawnAt).toBeTruthy();
      expect(withdrawn.value[0]?.nameDisplayConsent).toBe(false);
    }
  });
});
