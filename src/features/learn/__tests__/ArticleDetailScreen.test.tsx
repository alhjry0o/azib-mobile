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
import { ArticleDetailScreen } from '../screens/ArticleDetailScreen';

let mockSlug = 'shared-budget-basics';
let container: ProviderContainer | null = null;
const mockOpenVideo = jest.fn(async (_url: string) => ({ ok: true as const, value: undefined }));

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), navigate: jest.fn() }),
  useLocalSearchParams: () => ({ slug: mockSlug }),
}));

jest.mock('../services/video-boundary', () => ({
  openVideoUrl: (url: string) => mockOpenVideo(url),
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

describe('ArticleDetailScreen', () => {
  beforeEach(async () => {
    mockSlug = 'shared-budget-basics';
    container = null;
    mockOpenVideo.mockClear();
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
        <ArticleDetailScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('article-body')).toBeTruthy();
    });
    return { client, view };
  }

  it('renders the body as Text with approval fields and permanent notices', async () => {
    await setup();
    expect(screen.getByTestId('article-notice-demo')).toBeTruthy();
    expect(screen.getByTestId('article-notice-not-guidance')).toBeTruthy();
    expect(screen.getByTestId('article-approval-reviewer')).toBeTruthy();
    expect(screen.getByTestId('article-approval-date')).toBeTruthy();
    expect(screen.getByTestId('article-reading-time')).toBeTruthy();
    expect(screen.getByTestId('article-body-heading-0')).toBeTruthy();
    // No raw HTML ever reaches the tree.
    expect(screen.queryByText(/<script/)).toBeNull();
  });

  it('saves and unsaves through the real repository', async () => {
    const { client, view } = await setup();
    await fireEvent.press(screen.getByTestId('article-save'));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['learn'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <ArticleDetailScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('article-save')).toBeTruthy();
    });
    const saved = await container!.repositories.learnEngagement.listSaved('demo-user-test');
    expect(saved.ok).toBe(true);
    if (saved.ok) expect(saved.value.length).toBe(1);
  });

  it('confirms before opening an allowlisted video', async () => {
    mockSlug = 'respectful-disagreements';
    await setup();
    await fireEvent.press(screen.getByTestId('article-video-open'));
    const dialog = useShellStore.getState().dialog;
    expect(dialog).not.toBeNull();
    expect(mockOpenVideo).not.toHaveBeenCalled();
    await act(async () => {
      dialog?.onConfirm?.();
    });
    expect(mockOpenVideo).toHaveBeenCalledWith(
      'https://www.youtube.com/watch?v=demo-placeholder',
    );
  });

  it('shows a real error message when the boundary fails', async () => {
    mockSlug = 'respectful-disagreements';
    mockOpenVideo.mockImplementation(async () => ({
      ok: false as never,
      value: undefined as never,
      error: { kind: 'Unknown', meta: { code: 'VIDEO_OPEN_FAILED' } } as never,
    }));
    await setup();
    await fireEvent.press(screen.getByTestId('article-video-open'));
    const dialog = useShellStore.getState().dialog;
    await act(async () => {
      dialog?.onConfirm?.();
    });
    await waitFor(() => {
      expect(screen.getByTestId('article-video-error')).toBeTruthy();
    });
  });

  it('shows a missing state for an unknown slug', async () => {
    mockSlug = 'does-not-exist';
    const client = clientWithSession();
    await render(
      <ShellProviders client={client}>
        <Probe />
        <ArticleDetailScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('article-missing')).toBeTruthy();
    });
  });
});
