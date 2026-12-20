// Saves are per-owner. Views are AGGREGATE ONLY and the counter column is NOT
// client-writable (0039), so recordView refuses honestly instead of inventing
// a number or widening a grant. DECLARED OPEN ITEM.
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { mapDbError, notConnected } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, text, type Row } from '@/adapters/supabase/rows';
import type { OfferSave, PartnerEngagementRepository } from '../contracts/partner-engagement';
import { assertSaver, listSavedItems, saveItem, unsaveItem } from './saved-items';

function toSave(row: Row): OfferSave {
  const c = camelise(row);
  return Object.freeze({ ...baseOf(c), userId: text(c.userId), offerId: text(c.refId) });
}

export function createSupabasePartnerEngagementRepository(
  client: SupabaseClient,
): PartnerEngagementRepository {
  return Object.freeze({
    async save(userId: string, offerId: string): Promise<Result<OfferSave>> {
      const uid = await currentUserId(client);
      const allowed = assertSaver(userId, uid);
      if (!allowed.ok) return allowed;
      const saved = await saveItem(client, 'offer', userId, offerId);
      if (!saved.ok) return saved;
      return { ok: true, value: toSave(saved.value) };
    },
    async unsave(userId: string, offerId: string): Promise<Result<void>> {
      const uid = await currentUserId(client);
      const allowed = assertSaver(userId, uid);
      if (!allowed.ok) return allowed;
      return unsaveItem(client, 'offer', userId, offerId);
    },
    async listSaved(userId: string): Promise<Result<readonly OfferSave[]>> {
      const listed = await listSavedItems(client, 'offer', userId);
      if (!listed.ok) return listed;
      return { ok: true, value: listed.value.map(toSave) };
    },
    /** view_count has no client UPDATE grant and no server RPC yet. */
    async recordView(_offerId: string): Promise<Result<number>> {
      return { ok: false, error: notConnected('VIEW_COUNT_SERVER_PATH_MISSING') };
    },
    async getViews(offerId: string): Promise<Result<number>> {
      if (!isUuid(offerId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      const { data, error } = await client
        .from('partner_offers').select('view_count').eq('id', offerId).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      // No public projection exposes the counter: an unreadable row is NOT zero.
      if (!data) return { ok: false, error: notConnected('VIEW_COUNT_NOT_PUBLIC') };
      return { ok: true, value: Number((data as Row).view_count ?? 0) };
    },
    async getViewsForOffers(
      offerIds: readonly string[],
    ): Promise<Result<Readonly<Record<string, number>>>> {
      const ids = offerIds.filter(isUuid);
      if (ids.length === 0) return { ok: true, value: Object.freeze({}) };
      const { data, error } = await client
        .from('partner_offers').select('id,view_count').in('id', ids);
      if (error) return { ok: false, error: mapDbError(error) };
      const out: Record<string, number> = {};
      for (const row of data ?? []) {
        const r = row as Row;
        out[String(r.id)] = Number(r.view_count ?? 0);
      }
      // Unreadable ids are OMITTED, never reported as zero.
      return { ok: true, value: Object.freeze(out) };
    },
  });
}
