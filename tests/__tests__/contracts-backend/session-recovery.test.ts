// P19.2 (#36) — REAL boot-recovery proof on the local stack.
// Two clients share ONE secure slot but have SEPARATE memory, which is exactly
// what an app restart looks like. autoRefreshToken matches client.ts (true), so
// this measures the application path, not a simplified one.
//
// The second client is created AFTER sign-up: creating it earlier would let its
// initialization run against an empty slot and measure nothing.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createSessionStorage } from '@/adapters/supabase/session-storage';
import { stackEnv } from './harness';

interface Slot {
  readonly persistent: boolean;
  save(token: string): Promise<void>;
  read(): Promise<string | null>;
  clear(): Promise<void>;
}

function sharedSlot(): Slot {
  let value: string | null = null;
  return {
    persistent: true,
    async save(token: string) { value = token; },
    async read() { return value; },
    async clear() { value = null; },
  };
}

describe('session recovery across a restart (#36)', () => {
  const { url, anonKey } = stackEnv();
  const slot = sharedSlot();
  const options = (storage: ReturnType<typeof createSessionStorage>) => ({
    auth: {
      storage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });

  const first = createClient(url, anonKey, options(createSessionStorage(slot)));
  let second: SupabaseClient | null = null;
  let userId = '';

  afterAll(async () => {
    await first.auth.signOut({ scope: 'local' });
    if (second) await second.auth.signOut({ scope: 'local' });
    await slot.clear();
  });

  it('signs up and persists a redacted session', async () => {
    const email = `recovery-${Date.now()}-${Math.random().toString(36).slice(2, 10)}@example.invalid`;
    const { data, error } = await first.auth.signUp({ email, password: 'Contract-Pass-1234' });
    expect(error).toBeNull();
    expect(data.session).not.toBeNull();
    userId = data.user?.id ?? '';
    const disk = await slot.read();
    expect(disk).not.toBeNull();
    expect(disk ?? '').not.toContain(data.session?.access_token ?? 'missing');
  });

  it('a fresh client recovers a usable session from the secure slot', async () => {
    second = createClient(url, anonKey, options(createSessionStorage(slot)));
    const { data, error } = await second.auth.getSession();
    expect(error).toBeNull();
    expect(data.session).not.toBeNull();
    expect((data.session?.access_token ?? '').length).toBeGreaterThan(0);
  });

  it('the recovered session belongs to the same user', async () => {
    const { data } = await second!.auth.getUser();
    expect(data.user?.id).toBe(userId);
  });
});
