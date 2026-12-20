import type { Result } from '@/core/result';
import { CreateWeddingInputSchema, UpdateWeddingInputSchema } from '@/schemas/wedding';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, validation } from '@/adapters/supabase/errors';
import {
  baseOf, camelise, isUuid, numberOrNull, page, rangeOf, strings, text, textOrNull, type Row,
} from '@/adapters/supabase/rows';
import type {
  CreateWeddingInput, UpdateWeddingInput, Wedding, WeddingRepository,
} from '../contracts/wedding';
import type { ListQuery, PagedResult } from '../types';

/** Server-owned columns (0039): lifecycle, co-organizers and derived pointers. */
const FORBIDDEN: readonly (keyof UpdateWeddingInput)[] = Object.freeze([
'status', 'organizerId', 'coOrganizerIds', 'budgetVersion', 'agreementId',
'cancellationReasonKey', 'withdrawalPolicyVersion',
]);

function map(row: Row): Wedding {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    titleKey: text(c.titleKey),
    scheduledDate: text(c.scheduledDate),
    capacity: Number(c.capacity ?? 0),
    status: c.status as Wedding['status'],
    title: textOrNull(c.title),
    description: textOrNull(c.description),
    organizerId: textOrNull(c.organizerId),
    coOrganizerIds: strings(c.coOrganizerIds),
    governorateId: textOrNull(c.governorateId),
    districtId: textOrNull(c.districtId),
    city: textOrNull(c.city),
    alternateDate: textOrNull(c.alternateDate),
    targetCount: numberOrNull(c.targetCount),
    descriptionKey: textOrNull(c.descriptionKey),
    withdrawalPolicyVersion: textOrNull(c.withdrawalPolicyVersion),
    maxGroupSize: numberOrNull(c.maxGroupSize),
    budgetVersion: numberOrNull(c.budgetVersion),
    agreementId: textOrNull(c.agreementId),
    cancellationReasonKey: textOrNull(c.cancellationReasonKey),
  });
}

export function createSupabaseWeddingRepository(client: SupabaseClient): WeddingRepository {
  const table = () => client.from('group_weddings');
  return Object.freeze({
    async getById(id: string): Promise<Result<Wedding | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      // weddings_organizer has NO deleted_at filter, so archived rows are
      // excluded here (a read narrowing, never a security control).
      const { data, error } = await table()
        .select('*').eq('id', id).is('deleted_at', null).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<Wedding>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).is('deleted_at', null)
        .range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async create(input: CreateWeddingInput): Promise<Result<Wedding>> {
      const parsed = CreateWeddingInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_WEDDING', parsed.error) };
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.organizerId != null && parsed.data.organizerId !== uid) {
      return { ok: false, error: forbidden('NOT_ORGANIZER') };
      }
      // co_organizer_ids has no INSERT grant (0039): refuse honestly, never drop silently.
      if (parsed.data.coOrganizerIds !== undefined) {
      return { ok: false, error: forbidden('WEDDING_COORGANIZERS_SERVER_OWNED') };
      }
      const p = parsed.data;
      const { data, error } = await table()
        .insert({
          title_key: p.titleKey,
          title: p.title ?? null,
          description: p.description ?? null,
          description_key: p.descriptionKey ?? null,
          scheduled_date: p.scheduledDate,
          alternate_date: p.alternateDate ?? null,
          capacity: p.capacity,
          target_count: p.targetCount ?? null,
          max_group_size: p.maxGroupSize ?? null,
          organizer_id: uid,
          governorate_id: p.governorateId ?? null,
          district_id: p.districtId ?? null,
          city: p.city ?? null,
          withdrawal_policy_version: p.withdrawalPolicyVersion ?? null,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async update(id: string, input: UpdateWeddingInput): Promise<Result<Wedding>> {
      const parsed = UpdateWeddingInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_WEDDING', parsed.error) };
      for (const field of FORBIDDEN) {
        if (parsed.data[field] !== undefined) {
          return { ok: false, error: forbidden('WEDDING_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const p = parsed.data;
      const patch: Row = { updated_at: new Date().toISOString() };
      if (p.titleKey !== undefined) patch.title_key = p.titleKey;
      if (p.title !== undefined) patch.title = p.title;
      if (p.description !== undefined) patch.description = p.description;
      if (p.descriptionKey !== undefined) patch.description_key = p.descriptionKey;
      if (p.scheduledDate !== undefined) patch.scheduled_date = p.scheduledDate;
      if (p.alternateDate !== undefined) patch.alternate_date = p.alternateDate;
      if (p.capacity !== undefined) patch.capacity = p.capacity;
      if (p.targetCount !== undefined) patch.target_count = p.targetCount;
      if (p.maxGroupSize !== undefined) patch.max_group_size = p.maxGroupSize;
      if (p.governorateId !== undefined) patch.governorate_id = p.governorateId;
      if (p.districtId !== undefined) patch.district_id = p.districtId;
      if (p.city !== undefined) patch.city = p.city;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
    /** ARCHIVE. deleted_at IS granted here (unlike the personal tools). */
    async delete(id: string): Promise<Result<void>> {
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { error } = await table()
        .update({ deleted_at: new Date().toISOString() }).eq('id', id);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: undefined };
    },
  });
}
