import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@/theme';
import { StaffConsoleNotice } from '../StaffConsoleNotice';

const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: jest.fn(), navigate: jest.fn() }),
}));

describe('StaffConsoleNotice', () => {
  beforeEach(() => {
    mockReplace.mockClear();
  });

  it('states honestly that administration lives in AZIB Admin', () => {
    render(
      <ThemeProvider>
        <StaffConsoleNotice />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('staff-screen')).toBeTruthy();
    expect(screen.getByTestId('staff-demo-badge')).toBeTruthy();
    expect(screen.getByTestId('staff-admin-note')).toBeTruthy();
    expect(screen.getByTestId('staff-no-queues')).toBeTruthy();
  });

  it('offers exactly one working action and no review buttons', async () => {
    render(
      <ThemeProvider>
        <StaffConsoleNotice />
      </ThemeProvider>,
    );
    expect(screen.getAllByRole('button').length).toBe(1);
    await fireEvent.press(screen.getByTestId('staff-back-home'));
    expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
  });
});
