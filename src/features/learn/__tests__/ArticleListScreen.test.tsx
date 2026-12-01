import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import {
  ShellProviders,
  createTestQueryClient,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { useAppModeStore } from '@/stores';
import { ArticleListScreen } from '../screens/ArticleListScreen';

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockKey: string | undefined;

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, navigate: jest.fn() }),
  useLocalSearchParams: () => (mockKey ? { key: mockKey } : {}),
}));

describe('ArticleListScreen', () => {
  beforeEach(async () => {
    mockPush.mockClear();
    mockReplace.mockClear();
    mockKey = undefined;
    await resetShellStores();
  });

  it('lists the seeded articles with the permanent honesty notices', async () => {
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <ArticleListScreen />
      </ShellProviders>,
    );
    expect(screen.getByTestId('learn-list-notice-demo')).toBeTruthy();
    expect(screen.getByTestId('learn-list-notice-not-guidance')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByTestId('article-card-shared-budget-basics')).toBeTruthy();
    });
    expect(screen.getByTestId('article-card-respectful-disagreements')).toBeTruthy();
    expect(screen.getByTestId('article-card-home-setup-priorities')).toBeTruthy();
  });

  it('opens an article and navigates to a category', async () => {
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <ArticleListScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('article-open-shared-budget-basics')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('article-open-shared-budget-basics'));
    expect(mockPush).toHaveBeenCalledWith('/learn/article/shared-budget-basics');
    await fireEvent.press(screen.getByTestId('learn-category-disputes'));
    expect(mockPush).toHaveBeenCalledWith('/learn/category/disputes');
  });

  it('filters by the route category and shows an honest empty state', async () => {
    mockKey = 'rights';
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <ArticleListScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('learn-empty')).toBeTruthy();
    });
    expect(screen.queryByTestId('article-card-shared-budget-basics')).toBeNull();
  });

  it('filters by free text', async () => {
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <ArticleListScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('article-card-shared-budget-basics')).toBeTruthy();
    });
    await fireEvent.changeText(screen.getByTestId('learn-search'), 'disputes');
    await waitFor(() => {
      expect(screen.queryByTestId('article-card-shared-budget-basics')).toBeNull();
    });
    expect(screen.getByTestId('article-card-respectful-disagreements')).toBeTruthy();
  });

  it('shows NotConnected in backend mode', async () => {
    await act(() => {
      useAppModeStore.setState({ mode: 'backend', hydrated: true });
    });
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <ArticleListScreen />
      </ShellProviders>,
    );
    expect(screen.queryByTestId('learn-search')).toBeNull();
    expect(screen.getByTestId('learn-screen')).toBeTruthy();
  });
});
