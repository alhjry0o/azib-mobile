// Caller identity ONLY. Type-only SDK import so this module never pulls
// @supabase/supabase-js into the default Jest/Metro import graph.
import type { SupabaseClient } from '@supabase/supabase-js';

/** Never cached in module state. */
export async function currentUserId(client: SupabaseClient): Promise<string | null> {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  return data.user.id;
}
