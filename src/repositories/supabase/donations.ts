import type { Result } from '@/core/result';
import { CreateDonationInputSchema } from '@/schemas/donation';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  CreateDonationInput, Donation, DonationActor, DonationEvent, DonationRepository,
} from '../contracts/donation';
import type { ListQuery, PagedResult } from '../types';

function map(row: Row): Donation {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    donorId: text(c.donorId),
    amount: Number(c.amount ?? 0),
    currency: 'YER' as const,
    status: c.status as Donation['status'],
    note: textOrNull(c.note),
    programId: textOrNull(c.programId),
    anonymous: c.anonymous === true,
    idempotencyKey: textOrNull(c.idempotencyKey),
    providerReference: textOrNull(c.providerReference),
    receiptNumber: textOrNull(c.receiptNumber),
    verifiedAt: textOrNull(c.verifiedAt),
    verifiedBy: textOrNull(c.verifiedBy),
  });
}

export function createSupabaseDonationRepository(client: SupabaseClient): DonationRepository {
  const table = () => client.from('donations');
  const byId = async (id: string): Promise<Result<Donation | null>> => {
    if (!isUuid(id)) return { ok: true, value: null };
    const { data, error } = await table().select('*').eq('id', id).is('deleted_at', null).maybeSingle();
    if (error) return { ok: false, error: mapDbError(error) };
    return { ok: true, value: data ? map(data as Row) : null };
  };
  return Object.freeze({
    getById: byId,
    async list(query?: ListQuery): Promise<Result<PagedResult<Donation>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).is('deleted_at', null).range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async listByDonor(donorId: string): Promise<Result<PagedResult<Donation>>> {
      if (!isUuid(donorId)) return { ok: true, value: page([], 0, 20, 0) };
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).is('deleted_at', null).eq('donor_id', donorId);
      if (error) return { ok: false, error: mapDbError(error) };
      const items = (data ?? []).map((r) => map(r as Row));
      return { ok: true, value: page(items, count ?? items.length, items.length || 20, 0) };
    },
    async create(input: CreateDonationInput): Promise<Result<Donation>> {
      const parsed = CreateDonationInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_DONATION', parsed.error) };
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.donorId !== uid) return { ok: false, error: forbidden('NOT_DONATION_OWNER') };
      const key = parsed.data.idempotencyKey ?? null;
      if (key !== null && key.trim().length > 0) {
        // Idempotent path: the RPC returns the SAME intent for (donor, key).
        const { data, error } = await client.rpc('create_donation_intent', {
          p_program_id: parsed.data.programId ?? null,
          p_amount: parsed.data.amount,
          p_note: parsed.data.note ?? null,
          p_anonymous: parsed.data.anonymous ?? false,
          p_idempotency_key: key,
        });
        if (error) return { ok: false, error: mapDbError(error) };
        const id = (data as { id?: string } | null)?.id ?? '';
        const found = await byId(id);
        if (!found.ok) return found;
        if (!found.value) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
        return { ok: true, value: found.value };
      }
      // No key: the RPC requires one, so use the granted column INSERT.
      const { data, error } = await table()
        .insert({
          donor_id: uid,
          program_id: parsed.data.programId ?? null,
          amount: parsed.data.amount,
          currency: 'YER',
          note: parsed.data.note ?? null,
          anonymous: parsed.data.anonymous ?? false,
          data_origin: 'real',
        })
        .select('*')
        .single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    /** The donor's ONLY post-creation write is cancelling an intent (0025). */
    async advance(
      id: string,
      event: DonationEvent,
      actor: DonationActor,
    ): Promise<Result<Donation>> {
      if (event.type !== 'cancel' || actor !== 'donor') {
        return { ok: false, error: forbidden('CLIENT_WRITE_FORBIDDEN') };
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { data, error } = await table()
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
  });
}
