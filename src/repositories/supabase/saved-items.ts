// Shared saved_items helper. Three repositories use it (offers, jobs, articles),
// so the logic lives here once (rule 7). Table-level SELECT/INSERT/DELETE are
// granted (0039); ownership is enforced by the saved_owner policy (0038).
// unique (user_id, kind, ref_id) EXISTS in 0030 => 23505 is a real path.
//
// P18b.3 ADDITIVE: ref_id is text. Offers/jobs use uuids; article saves use a
// SLUG. `uuidRef` defaults to true, so every existing 4-argument call is
// byte-for-byte unchanged.
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { forbidden, isNoRows, mapDbError } from '@/adapters/supabase/errors';
import { isUuid, type Row } from '@/adapters/supabase/rows';

export type SavedKind = 'offer' | 'job' | 'article';

export interface SavedRefOptions {
  /** true (default) for uuid refs; false for slug refs (articles). */
  readonly uuidRef?: boolean;
}

function refOk(refId: string, options?: SavedRefOptions): boolean {
  if (options?.uuidRef === false) {
    return refId.trim().length > 0 && refId.length <= 120;
  }
  return isUuid(refId);
}

export async function saveItem(
  client: SupabaseClient,
  kind: SavedKind,
  userId: string,
  refId: string,
  options?: SavedRefOptions,
): Promise<Result<Row>> {
  if (!isUuid(userId) || !refOk(refId, options)) {
    return { ok: false, error: mapDbError({ code: '22P02' }) };
  }
  const table = () => client.from('saved_items');
  const existing = await table()
    .select('*').eq('user_id', userId).eq('kind', kind).eq('ref_id', refId).maybeSingle();
  if (existing.error && !isNoRows(existing.error)) {
    return { ok: false, error: mapDbError(existing.error) };
  }
  if (existing.data) return { ok: true, value: existing.data as Row };
  const inserted = await table()
    .insert({ user_id: userId, kind, ref_id: refId, data_origin: 'real' })
    .select('*')
    .single();
  if (inserted.error) {
    // unique (user_id, kind, ref_id): another call already saved it.
    if ((inserted.error as { code?: string }).code === '23505') {
      const again = await table()
        .select('*').eq('user_id', userId).eq('kind', kind).eq('ref_id', refId).maybeSingle();
      if (again.data) return { ok: true, value: again.data as Row };
    }
    return { ok: false, error: mapDbError(inserted.error) };
  }
  return { ok: true, value: inserted.data as Row };
}

export async function unsaveItem(
  client: SupabaseClient,
  kind: SavedKind,
  userId: string,
  refId: string,
  options?: SavedRefOptions,
): Promise<Result<void>> {
  if (!isUuid(userId) || !refOk(refId, options)) {
    return { ok: false, error: mapDbError({ code: '22P02' }) };
  }
  const { error } = await client
    .from('saved_items')
    .delete()
    .eq('user_id', userId)
    .eq('kind', kind)
    .eq('ref_id', refId);
  if (error) return { ok: false, error: mapDbError(error) };
  return { ok: true, value: undefined };
}

export async function listSavedItems(
  client: SupabaseClient,
  kind: SavedKind,
  userId: string,
): Promise<Result<readonly Row[]>> {
  if (!isUuid(userId)) return { ok: true, value: [] };
  const { data, error } = await client
    .from('saved_items')
    .select('*')
    .eq('user_id', userId)
    .eq('kind', kind)
    .order('created_at', { ascending: false });
  if (error) return { ok: false, error: mapDbError(error) };
  return { ok: true, value: (data ?? []) as readonly Row[] };
}

/** Saves are private to their owner: a mismatched userId is refused up front. */
export function assertSaver(userId: string, uid: string | null): Result<void> {
  if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
  if (userId !== uid) return { ok: false, error: forbidden('NOT_SAVE_OWNER') };
  return { ok: true, value: undefined };
}
