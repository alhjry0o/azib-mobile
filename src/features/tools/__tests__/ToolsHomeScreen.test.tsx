import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  ShellProviders,
  createTestQueryClient,
  makeDemoSession,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { sessionQueryKey } from '@/features/shell/use-session';
import { ToolsHomeScreen } from '../screens/ToolsHomeScreen';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn(), navigate: jest.fn() }),
}));

function clientWithSession() {
  const client = createTestQueryClient();
  client.setQueryData(sessionQueryKey('demo'), { ok: true, value: makeDemoSession() });
  return client;
}

describe('ToolsHomeScreen', () => {
  beforeEach(async () => {
    mockPush.mockClear();
    await resetShellStores();
  });

  it('shows the estimate notice and routes both tools to real screens', async () => {
    await render(
      <ShellProviders client={clientWithSession()}>
        <ToolsHomeScreen />
      </ShellProviders>,
    );
    expect(screen.getByTestId('tools-hub-estimate')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tools-open-calculator'));
    expect(mockPush).toHaveBeenCalledWith('/tools/calculator');
    await fireEvent.press(screen.getByTestId('tools-open-guide'));
    expect(mockPush).toHaveBeenCalledWith('/tools/guide');
  });
});
