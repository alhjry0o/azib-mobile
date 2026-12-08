import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@/theme';
import { StaffShortcutSection } from '../sections/role/StaffShortcutSection';

let mockStaffEnabled = false;
const mockNavigate = jest.fn();

jest.mock('@/config/featureFlags', () => ({
  get featureFlags() {
    return { FEATURE_STAFF_CONSOLE: mockStaffEnabled };
  },
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ navigate: mockNavigate, push: jest.fn(), replace: jest.fn() }),
}));

// RNTL v14: render is async. Without await, `screen` is never bound.
async function renderSection() {
  return render(
    <ThemeProvider>
      <StaffShortcutSection />
    </ThemeProvider>,
  );
}

describe('StaffShortcutSection', () => {
  beforeEach(() => {
    mockStaffEnabled = false;
    mockNavigate.mockClear();
  });

  it('renders nothing while the flag is off', async () => {
    await renderSection();
    expect(screen.queryByTestId('role-staff', { includeHiddenElements: true })).toBeNull();
  });

  it('renders and navigates when the flag is on', async () => {
    mockStaffEnabled = true;
    await renderSection();
    expect(screen.getByTestId('role-staff')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('role-staff'));
    expect(mockNavigate).toHaveBeenCalledWith('/(staff)');
  });
});
