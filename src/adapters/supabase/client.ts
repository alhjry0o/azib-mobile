// THE ONLY module that imports the SDK at runtime. Nothing in the default
// import graph reaches it, so the 345 existing suites never load supabase-js.
// App-level activation (react.tsx) is a DECLARED OPEN ITEM: the screens are
// still gated on mode === 'demo', so activating it now adds no visible value.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppEnv } from '@/config/env';
import { createTokenVault } from '@/features/auth/token-vault';
import { createSessionStorage } from './session-storage';

export type { SupabaseClient };

/**
 * Email/password only. detectSessionInUrl is false: there is no OAuth redirect
 * to parse, which also keeps the URL/PKCE surface out of React Native.
 */
export function createSupabaseClient(env: AppEnv): SupabaseClient | null {
  if (!env.isSupabaseConfigured || env.SUPABASE_URL === null || env.SUPABASE_ANON_KEY === null) {
    return null;
  }
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: {
      storage: createSessionStorage(createTokenVault()),
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
}

/** Caller identity for owner checks. Never cached in module state. */
export async function currentUserId(client: SupabaseClient): Promise<string | null> {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  return data.user.id;
}
