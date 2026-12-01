import { useEffect } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import {
  ShellProviders,
  createTestQueryClient,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { useProviderContainer, type ProviderContainer } from '@/providers';
import { useAppModeStore } from '@/stores';
import { ImpactScreen } from '../screens/ImpactScreen';

let container: ProviderContainer | null = null;

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), navigate: jest.fn() }),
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
    const value =
      testID === 'impact-to'
        ? new Date('2026-12-01T00:00:00.000Z')
        : new Date('2026-01-01T00:00:00.000Z');
    return (
      <Pressable testID={testID} onPress={() => onChange(value)}>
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

describe('ImpactScreen', () => {
  beforeEach(async () => {
    container = null;
    await resetShellStores();
  });

  async function setup() {
    const client = createTestQueryClient();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <ImpactScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('impact-chart')).toBeTruthy();
    });
    return { client, view };
  }

  it('labels the demo bucket and marks the unverified discount unavailable', async () => {
    await setup();
    expect(screen.getByTestId('impact-bucket-notice')).toBeTruthy();
    expect(screen.getByTestId('metric-unavailable-verifiedDiscountValue')).toBeTruthy();
    expect(screen.queryByTestId('metric-value-verifiedDiscountValue')).toBeNull();
    expect(screen.getByTestId('metric-assistanceCompleted')).toBeTruthy();
  });

  it('counts real rows only in the real bucket', async () => {
    const { client, view } = await setup();
    await act(async () => {
      await container!.repositories.jobs.create({ titleKey: 'jobs:customJob' });
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['impact'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <ImpactScreen />
      </ShellProviders>,
    );
    await fireEvent.press(screen.getByTestId('impact-bucket'));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['impact'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <ImpactScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('impact-chart')).toBeTruthy();
    });
    expect(screen.getByTestId('impact-bars-empty')).toBeTruthy();
  });

  it('applies and clears a period filter', async () => {
    const { client, view } = await setup();
    await fireEvent.press(screen.getByTestId('impact-from'));
    await fireEvent.press(screen.getByTestId('impact-to'));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['impact'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <ImpactScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('impact-chart')).toBeTruthy();
    });
    expect(screen.queryByTestId('impact-period-error')).toBeNull();
    await fireEvent.press(screen.getByTestId('impact-clear-period'));
    await waitFor(() => {
      expect(screen.getByTestId('impact-chart')).toBeTruthy();
    });
  });

  it('shows NotConnected in backend mode and never renders demo numbers', async () => {
    await act(() => {
      useAppModeStore.setState({ mode: 'backend', hydrated: true });
    });
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <Probe />
        <ImpactScreen />
      </ShellProviders>,
    );
    expect(screen.queryByTestId('impact-chart')).toBeNull();
    expect(screen.getByTestId('impact-screen')).toBeTruthy();
  });
});
