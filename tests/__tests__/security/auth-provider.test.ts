// P19.3 — the provider layer, unit-tested with a structural client.
// It lives in `npm test` (AsyncStorage is mocked there); the contracts project
// emptied setupFiles and must not pull React Native through the stores.
import type { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseAuthProvider } from '@/providers/supabase/auth';
import type { DeleteAccountInput } from '@/providers/contracts/auth';
import { useAuthStore } from '@/stores/auth.store';
import { useSettingsStore } from '@/stores/settings.store';

interface Calls {
  globalSignOut: number;
  localSignOut: number;
  signIn: number;
  updateUser: number;
}

function fakeClient(options: {
  globalFails?: boolean;
  localFails?: boolean;
  exportPayload?: Record<string, unknown>;
}): { client: SupabaseClient; calls: Calls } {
  const calls: Calls = { globalSignOut: 0, localSignOut: 0, signIn: 0, updateUser: 0 };
  const client = {
    auth: {
      async signOut(config?: { scope?: string }) {
        if (config?.scope === 'local') {
          calls.localSignOut += 1;
          return { error: options.localFails ? { message: 'local failed', status: 500 } : null };
        }
        calls.globalSignOut += 1;
        return { error: options.globalFails ? { message: 'offline', status: 0 } : null };
      },
      async getUser() {
        return {
          data: { user: { id: 'u1', email: 'x@example.invalid', created_at: '2026-01-01' } },
          error: null,
        };
      },
      async signInWithPassword() {
        calls.signIn += 1;
        return { data: {}, error: null };
      },
      async updateUser() {
        calls.updateUser += 1;
        return { data: {}, error: null };
      },
    },
    from() {
      return {
        select() {
          return { limit: async () => ({ error: null }) };
        },
      };
    },
    async rpc() {
      return { data: options.exportPayload ?? {}, error: null };
    },
  } as unknown as SupabaseClient;
  return { client, calls };
}

describe('supabase auth provider', () => {
  beforeEach(() => {
    useAuthStore.setState({ guestActive: true, redirectAfterAuth: '/(app)/home' });
    useSettingsStore.setState({ searchHistory: ['previous term'] });
  });

  it('signOut prefers global and clears local session state', async () => {
    const { client, calls } = fakeClient({});
    const result = await createSupabaseAuthProvider(client).signOut();
    expect(result.ok).toBe(true);
    expect(calls.globalSignOut).toBe(1);
    expect(calls.localSignOut).toBe(0);
    expect(useAuthStore.getState().guestActive).toBe(false);
    expect(useAuthStore.getState().redirectAfterAuth).toBeNull();
    expect(useSettingsStore.getState().searchHistory).toEqual([]);
  });

  it('signOut falls back to local when global fails', async () => {
    const { client, calls } = fakeClient({ globalFails: true });
    const result = await createSupabaseAuthProvider(client).signOut();
    expect(result.ok).toBe(true);
    expect(calls.localSignOut).toBe(1);
  });

  it('signOut reports an error only when both scopes fail', async () => {
    const { client } = fakeClient({ globalFails: true, localFails: true });
    const result = await createSupabaseAuthProvider(client).signOut();
    expect(result.ok).toBe(false);
  });

  it('changePassword re-authenticates before updating', async () => {
    const { client, calls } = fakeClient({});
    const result = await createSupabaseAuthProvider(client).changePassword({
      currentPassword: 'Contract-Pass-1234',
      newPassword: 'Contract-Pass-5678',
    });
    expect(result.ok).toBe(true);
    expect(calls.signIn).toBe(1);
    expect(calls.updateUser).toBe(1);
  });

  it('changePassword refuses a weak new password before any network call', async () => {
    const { client, calls } = fakeClient({});
    const result = await createSupabaseAuthProvider(client).changePassword({
      currentPassword: 'Contract-Pass-1234',
      newPassword: 'short',
    });
    expect(result.ok).toBe(false);
    expect(calls.signIn).toBe(0);
    expect(calls.updateUser).toBe(0);
  });

  it('export maps consents and claims no session list', async () => {
    const { client } = fakeClient({
      exportPayload: {
        exportedAt: '2026-12-17T00:00:00.000Z',
        profile: { displayName: 'Owner' },
        consents: [{ kind: 'terms', version: 'v1', grantedAt: '2026-12-01T00:00:00.000Z' }],
      },
    });
    const result = await createSupabaseAuthProvider(client).exportAccountData();
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.consents).toHaveLength(1);
      expect(result.value.sessions).toEqual([]);
      expect(result.value.deletionRequest).toBeNull();
    }
  });

  it('account deletion scheduling stays NotConnected, never fabricated', async () => {
    const { client } = fakeClient({});
    // The capability returns NotConnected BEFORE using its input, so this test
    // asserts the refusal, not the contract's field names.
    const result = await createSupabaseAuthProvider(client).requestAccountDeletion(
      {} as DeleteAccountInput,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.kind).toBe('NotConnected');
      expect(result.error.meta.code).toBe('DELETION_SCHEDULE_NOT_SUPPORTED');
    }
  });

  it('session listing stays NotConnected', async () => {
    const { client } = fakeClient({});
    const result = await createSupabaseAuthProvider(client).listSessions();
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('NotConnected');
  });
});
