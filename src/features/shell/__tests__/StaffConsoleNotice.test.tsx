import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@/theme';
import { StaffConsoleNotice } from '../StaffConsoleNotice';

const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: jest.fn(), navigate: jest.fn() }),
}));

// Screen calls useSafeAreaInsets(). Jest never fires onLayout measurement,
// so the provider must be given explicit initial metrics.
const initialMetrics = {
  frame: { x: 0, y: 0, width: 320, height: 640 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function renderNotice() {
  return render(
    <SafeAreaProvider initialMetrics={initialMetrics}>
      <ThemeProvider>
        <StaffConsoleNotice />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

describe('StaffConsoleNotice', () => {
  beforeEach(() => {
    mockReplace.mockClear();
  });

  it('states honestly that administration lives in AZIB Admin', async () => {
    await renderNotice();
    expect(screen.getByTestId('staff-screen')).toBeTruthy();
    expect(screen.getByTestId('staff-demo-badge')).toBeTruthy();
    expect(screen.getByTestId('staff-admin-note')).toBeTruthy();
    expect(screen.getByTestId('staff-no-queues')).toBeTruthy();
  });

  it('offers exactly one working action and no review buttons', async () => {
    await renderNotice();
    expect(screen.getAllByRole('button').length).toBe(1);
    await fireEvent.press(screen.getByTestId('staff-back-home'));
    expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
  });
});
