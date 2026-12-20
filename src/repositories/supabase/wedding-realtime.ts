// ADDITIVE realtime helpers for polls/votes. WeddingPollRepository has NO
// subscribe method, and adding one would break the mock and touch a contract.
// These are therefore standalone and NOT yet wired to any hook (features are
// untouched in P18b). Both tables ARE published in 0042; wait:true is applied
// by the corrected subscribeToTable helper.
import type { SupabaseClient } from '@/adapters/supabase/client';
import { subscribeToTable } from '@/adapters/supabase/realtime';
import { isUuid } from '@/adapters/supabase/rows';

/** Poll opens/closes for a group. Returns a synchronous unsubscribe. */
export function subscribeToPolls(
  client: SupabaseClient,
  groupId: string,
  onChange: () => void,
): () => void {
  if (!isUuid(groupId)) return () => {};
  return subscribeToTable(client, 'wedding_polls', `group_id=eq.${groupId}`, onChange);
}

/** Vote casts/replacements for one poll. */
export function subscribeToVotes(
  client: SupabaseClient,
  pollId: string,
  onChange: () => void,
): () => void {
  if (!isUuid(pollId)) return () => {};
  return subscribeToTable(client, 'wedding_votes', `poll_id=eq.${pollId}`, onChange);
}
