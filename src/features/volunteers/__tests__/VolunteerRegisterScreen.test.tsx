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
import { VolunteerRegisterScreen } from '../screens/VolunteerRegisterScreen';

const mockReplace = jest.fn();
let container: ProviderContainer | null = null;

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: jest.fn(), navigate: jest.fn() }),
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

describe('VolunteerRegisterScreen', () => {
  beforeEach(async () => {
    mockReplace.mockClear();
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
        <VolunteerRegisterScreen />
      </ShellProviders>,
    );
    return { client, view };
  }

  it('states the privacy boundary and blocks an empty submission', async () => {
    await setup();
    expect(screen.getByTestId('volunteer-privacy-note')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('volunteer-register-submit'));
    await waitFor(() => {
      expect(screen.getByTestId('volunteer-register-error')).toBeTruthy();
    });
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('toggles availability cells and saves a complete profile', async () => {
    await setup();
    await fireEvent.press(screen.getByTestId('volunteer-region-sanaa'));
    await fireEvent.press(screen.getByTestId('volunteer-help-donation_delivery'));
    await fireEvent.press(screen.getByTestId('volunteer-availability-cell-0'));
    await fireEvent.press(screen.getByTestId('volunteer-availability-cell-4'));
    await fireEvent.press(screen.getByTestId('volunteer-register-submit'));
    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/volunteers');
    });
    const listed = await container!.repositories.volunteers.list();
    expect(listed.ok).toBe(true);
    if (!listed.ok) return;
    expect(listed.value.total).toBe(1);
    const saved = listed.value.items[0];
    expect(saved?.userId).toBe('demo-user-test');
    expect(saved?.governorateIds).toEqual(['sanaa']);
    expect(saved?.helpTypes).toEqual(['donation_delivery']);
    expect(saved?.availability?.length).toBe(21);
    expect(saved?.availability?.[0]).toBe(true);
    expect(saved?.availability?.[4]).toBe(true);
    expect(saved?.availability?.[1]).toBe(false);
  });
});
