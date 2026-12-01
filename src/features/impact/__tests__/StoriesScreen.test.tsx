import { useEffect } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import {
  ShellProviders,
  createTestQueryClient,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { useProviderContainer, type ProviderContainer } from '@/providers';
import { StoriesScreen } from '../screens/StoriesScreen';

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

describe('StoriesScreen', () => {
  beforeEach(async () => {
    container = null;
    await resetShellStores();
  });

  it('is honestly empty without any recorded consent', async () => {
    const client = createTestQueryClient();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <StoriesScreen />
      </ShellProviders>,
    );
    await act(async () => {
      const repo = container!.repositories.applications;
      const created = await repo.create({
        applicantId: 'a1',
        programId: 'p1',
        requestedAmount: 1000,
      });
      if (created.ok) await repo.updateStatus(created.value.id, 'approved');
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['impact'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <StoriesScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('stories-empty')).toBeTruthy();
    });
    expect(screen.getByTestId('stories-consent-note')).toBeTruthy();
  });
});
