import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, numberOrNull, page, rangeOf, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  CreateSoukRequestInput, SoukRequest, SoukRequestRepository, UpdateSoukRequestInput,
} from '../contracts/souk-request';
import type { ListQuery, PagedResult } from '../types';

/** Only the two consents and the two confirmations are client-writable (0039). */
const FORBIDDEN: readonly (keyof UpdateSoukRequestInput)[] = Object.freeze([
  'status', 'decidedBy', 'decidedAt', 'reasonKey', 'handoverCode',
  'handedOverAt', 'rating', 'ratingNote', 'ratedBy', 'ratedAt',
]);

function map(row: Row): SoukRequest {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    itemId: text(c.itemId),
    requesterId: text(c.requesterId),
    reason: text(c.reason),
    status: c.status as SoukRequest['status'],
    decidedBy: textOrNull(c.decidedBy),
    decidedAt: textOrNull(c.decidedAt),
    reasonKey: textOrNull(c.reasonKey),
    handoverCode: textOrNull(c.handoverCode),
    donorContactConsent: c.donorContactConsent === true,
    recipientContactConsent: c.recipientContactConsent === true,
    donorConfirmedAt: textOrNull(c.donorConfirmedAt),
    recipientConfirmedAt: textOrNull(c.recipientConfirmedAt),
    handedOverAt: textOrNull(c.handedOverAt),
    rating: numberOrNull(c.rating),
    ratingNote: textOrNull(c.ratingNote),
    ratedBy: textOrNull(c.ratedBy),
    ratedAt: textOrNull(c.ratedAt),
  });
}

export function createSupabaseSoukRequestRepository(client: SupabaseClient): SoukRequestRepository {
  const table = () => client.from('item_requests');
  return Object.freeze({
    async getById(id: string): Promise<Result<SoukRequest | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async listByItem(itemId: string): Promise<Result<readonly SoukRequest[]>> {
      if (!isUuid(itemId)) return { ok: true, value: [] };
      const { data, error } = await table()
        .select('*').eq('item_id', itemId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async listByRequester(requesterId: string): Promise<Result<readonly SoukRequest[]>> {
      if (!isUuid(requesterId)) return { ok: true, value: [] };
      const { data, error } = await table()
        .select('*').eq('requester_id', requesterId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<SoukRequest>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async create(input: CreateSoukRequestInput): Promise<Result<SoukRequest>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (input.requesterId !== uid) return { ok: false, error: forbidden('NOT_REQUESTER') };
      if (!isUuid(input.itemId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      if (input.reason.trim().length === 0) return { ok: false, error: mapDbError({ code: '22023' }) };
      const { data, error } = await table()
        .insert({ item_id: input.itemId, requester_id: uid, reason: input.reason, data_origin: 'real' })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async update(id: string, input: UpdateSoukRequestInput): Promise<Result<SoukRequest>> {
      for (const field of FORBIDDEN) {
        if (input[field] !== undefined) {
          return { ok: false, error: forbidden('REQUEST_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const patch: Row = { updated_at: new Date().toISOString() };
      if (input.donorContactConsent !== undefined) patch.donor_contact_consent = input.donorContactConsent;
      if (input.recipientContactConsent !== undefined) patch.recipient_contact_consent = input.recipientContactConsent;
      if (input.donorConfirmedAt !== undefined) patch.donor_confirmed_at = input.donorConfirmedAt;
      if (input.recipientConfirmedAt !== undefined) patch.recipient_confirmed_at = input.recipientConfirmedAt;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
  });
}
