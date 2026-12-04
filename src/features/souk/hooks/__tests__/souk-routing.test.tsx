import { useEffect } from 'react';
import { act, render } from '@testing-library/react-native';
import {
  ShellProviders,
  createTestQueryClient,
  makeDemoSession,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { sessionQueryKey } from '@/features/shell/use-session';
import { useProviderContainer, type ProviderContainer } from '@/providers';
import { useAuthStore } from '@/stores';
import { useSoukInbox, type SoukInboxApi } from '../use-souk-inbox';

let container: ProviderContainer | null = null;
let inbox: SoukInboxApi | null = null;

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), navigate: jest.fn() }),
}));

function Probe() {
  const providerContainer = useProviderContainer();
  const api = useSoukInbox();
  useEffect(() => {
    container = providerContainer;
    inbox = api;
  }, [providerContainer, api]);
  return null;
}

function clientWithSession() {
  const client = createTestQueryClient();
  client.setQueryData(sessionQueryKey('demo'), { ok: true, value: makeDemoSession() });
  return client;
}

const REASON = 'I need this item for my family home setup this month.';

async function seedRequest(): Promise<string> {
  const repos = container!.repositories;
  const item = await repos.souk.create({
    titleKey: 'marketplace:souk.customItem',
    category: 'furniture',
    donorId: 'demo-user-test',
  });
  if (!item.ok) throw new Error('item setup failed');
  const request = await repos.soukRequests.create({
    itemId: item.value.id,
    requesterId: 'requester-1',
    reason: REASON,
  });
  if (!request.ok) throw new Error('request setup failed');
  return request.value.id;
}

describe('souk request routing end-to-end (#85)', () => {
  beforeEach(async () => {
    container = null;
    inbox = null;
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
      </ShellProviders>,
    );
    const requestId = await seedRequest();
    return { client, view, requestId };
  }

  it('lets the donor decide when settings route to donor', async () => {
    const { requestId } = await setup();
    await act(async () => {
      await container!.repositories.settings.update('system_settings', {
        soukRequestRouting: 'donor',
      });
    });
    let ok = false;
    await act(async () => {
      const result = await inbox!.decide(requestId, 'accepted');
      ok = result.ok;
    });
    expect(ok).toBe(true);
    const found = await container!.repositories.soukRequests.getById(requestId);
    if (found.ok && found.value) expect(found.value.status).toBe('accepted');
  });

  it('blocks the donor when settings route to staff', async () => {
    const { requestId } = await setup();
    await act(async () => {
      await container!.repositories.settings.update('system_settings', {
        soukRequestRouting: 'staff',
      });
    });
    let code: string | undefined;
    await act(async () => {
      const result = await inbox!.decide(requestId, 'accepted');
      if (!result.ok) code = result.error.meta.code;
    });
    expect(code).toBe('NO_PERMISSION');
    const found = await container!.repositories.soukRequests.getById(requestId);
    if (found.ok && found.value) expect(found.value.status).toBe('pending');
  });

  it('keeps the donor path when no settings record exists', async () => {
    const { requestId } = await setup();
    let ok = false;
    await act(async () => {
      const result = await inbox!.decide(requestId, 'accepted');
      ok = result.ok;
    });
    expect(ok).toBe(true);
  });
});
