// Real-stack fixtures for the backend contract harness. NO behavioural mock.
//
// The client is built directly (not via createSupabaseClient) because that
// factory pulls token-vault -> react-native + expo-secure-store. This harness
// tests the ADAPTERS, not the client factory.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseProgramRepository } from '@/repositories/supabase/programs';

export interface ContractContext {
  readonly client: SupabaseClient;
  readonly userId: string;
  readonly email: string;
  dispose(): Promise<void>;
}

/** Local-only. The harness must never be pointed at a hosted project. */
const LOCAL_URL = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/;

export function stackEnv(): { url: string; anonKey: string } {
  const url = process.env.AZIB_CONTRACTS_URL ?? '';
  const anonKey = process.env.AZIB_CONTRACTS_ANON_KEY ?? '';
  if (process.env.SUPABASE_LOCAL !== '1' || url.length === 0 || anonKey.length === 0) {
    throw new Error(
      'contracts-backend needs a REAL local stack: SUPABASE_LOCAL=1 + ' +
        'AZIB_CONTRACTS_URL + AZIB_CONTRACTS_ANON_KEY. ' +
        'Run it through .github/workflows/db-contracts.yml.',
    );
  }
  if (!LOCAL_URL.test(url)) {
    throw new Error(`refusing a non-local target for the contract harness: ${url}`);
  }
  return { url, anonKey };
}

export function newClient(): SupabaseClient {
  const { url, anonKey } = stackEnv();
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

function suffix(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function uniqueKey(prefix: string): string {
  return `${prefix}-${suffix()}`;
}

/**
 * One throwaway account per suite. config.jsonc sets enable_confirmations=false,
 * so signUp returns a session immediately and sends NO email.
 */
export async function makeContext(): Promise<ContractContext> {
  const client = newClient();
  const email = `contract-${Date.now()}-${suffix()}@example.invalid`;
  const { data, error } = await client.auth.signUp({
    email,
    password: 'Contract-Pass-1234',
  });
  if (error || !data.user || !data.session) {
    throw new Error(
      `signUp failed (auth.email.enable_confirmations must be false): ${
        error?.message ?? 'no session returned'
      }`,
    );
  }
  const userId = data.user.id;
  return {
    client,
    userId,
    email,
    async dispose(): Promise<void> {
      await client.auth.signOut();
    },
  };
}

/**
 * The fixture seeds exactly ONE open, real catalog program. It is DISCOVERED
 * here, never hard-coded, so the workflow and the harness share no literal id.
 */
export async function seededProgramId(client: SupabaseClient): Promise<string> {
  const listed = await createSupabaseProgramRepository(client).list({ limit: 5 });
  if (!listed.ok) {
    throw new Error(`programs.list failed: ${listed.error.meta.code ?? listed.error.kind}`);
  }
  const first = listed.value.items[0];
  if (!first) {
    throw new Error(
      'no readable assistance_programs row. db-contracts.yml must apply ' +
        'ci/contracts-fixture.sql after the catalog seed.',
    );
  }
  return first.id;
}
