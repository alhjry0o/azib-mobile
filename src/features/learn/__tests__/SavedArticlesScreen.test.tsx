import { useEffect } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import {
  ShellProviders,
  createTestQueryClient,
  makeDemoSession,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { sessionQueryKey } from '@/features/shell/use-session';
import { useProviderContainer, type ProviderContainer } from '@/providers';
import { useAuthStore } from '@/stores';
import { SavedArticlesScreen } from '../screens/SavedArticlesScreen';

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

describe('SavedArticlesScreen', () => {
  beforeEach(async () => {
    container = null;
    await resetShellStores();
    await act(() => {
      useAuthStore.setState({ guestActive: false, hydrated: true, challenge: null });
    });
  });

  it('shows an honest empty state', async () => {
    await render(
      <ShellProviders client={clientWithSession()}>
        <Probe />
        <SavedArticlesScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('learn-saved-empty')).toBeTruthy();
    });
  });

  it('lists only the owner’s saved articles', async () => {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <SavedArticlesScreen />
      </ShellProviders>,
    );
    await act(async () => {
      await container!.repositories.learnEngagement.save('demo-user-test', 'home-setup-priorities');
      await container!.repositories.learnEngagement.save('someone-else', 'shared-budget-basics');
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['learn'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <SavedArticlesScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('article-card-home-setup-priorities')).toBeTruthy();
    });
    expect(screen.queryByTestId('article-card-shared-budget-basics')).toBeNull();
  });
});
