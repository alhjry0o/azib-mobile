import type { Result } from '@/core/result';
import { CreateSoukItemInputSchema, UpdateSoukItemInputSchema } from '@/schemas/souk';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, numberOrNull, page, rangeOf, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type { CreateSoukItemInput, SoukItem, SoukRepository, UpdateSoukItemInput } from '../contracts/souk';
import type { ListQuery, PagedResult } from '../types';

const CREATE_FORBIDDEN: readonly (keyof CreateSoukItemInput)[] = Object.freeze(['status', 'expiresAt']);
const UPDATE_FORBIDDEN: readonly (keyof UpdateSoukItemInput)[] = Object.freeze([
  'status', 'donorId', 'reservedForRequestId', 'expiresAt',
  'rejectionReasonKey', 'duplicateFlag', 'saleWordFlag',
]);

function map(row: Row): SoukItem {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    titleKey: text(c.titleKey),
    category: text(c.category),
    status: c.status as SoukItem['status'],
    donorId: textOrNull(c.donorId),
    title: textOrNull(c.title),
    description: textOrNull(c.description),
    condition: (c.condition ?? undefined) as SoukItem['condition'],
    governorateId: textOrNull(c.governorateId),
    districtId: textOrNull(c.districtId),
    deliveryMethod: (c.deliveryMethod ?? undefined) as SoukItem['deliveryMethod'],
    imageFileIds: strings(c.imageFileIds),
    imageFingerprints: strings(c.imageFingerprints),
    estimatedValue: numberOrNull(c.estimatedValue),
    noResaleConsentAt: textOrNull(c.noResaleConsentAt),
    reservedForRequestId: textOrNull(c.reservedForRequestId),
    expiresAt: textOrNull(c.expiresAt),
    rejectionReasonKey: textOrNull(c.rejectionReasonKey),
    duplicateFlag: c.duplicateFlag === true,
    saleWordFlag: c.saleWordFlag === true,
  });
}

export function createSupabaseSoukRepository(client: SupabaseClient): SoukRepository {
  const table = () => client.from('donated_items');
  return Object.freeze({
    async getById(id: string): Promise<Result<SoukItem | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('id', id).is('deleted_at', null).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<SoukItem>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).is('deleted_at', null)
        .range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    /** DECLARED: the row starts as 'draft' (DB default), not 'available'. */
    async create(input: CreateSoukItemInput): Promise<Result<SoukItem>> {
      const parsed = CreateSoukItemInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_SOUK_ITEM', parsed.error) };
      for (const field of CREATE_FORBIDDEN) {
        if (parsed.data[field] !== undefined) {
          return { ok: false, error: forbidden('SOUK_FIELD_WRITE_FORBIDDEN') };
        }
      }
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.donorId != null && parsed.data.donorId !== uid) {
        return { ok: false, error: forbidden('NOT_ITEM_DONOR') };
      }
      const p = parsed.data;
      const { data, error } = await table()
        .insert({
          donor_id: uid,
          title_key: p.titleKey,
          title: p.title ?? null,
          category: p.category,
          description: p.description ?? null,
          condition: p.condition ?? null,
          governorate_id: p.governorateId ?? null,
          district_id: p.districtId ?? null,
          delivery_method: p.deliveryMethod ?? null,
          image_file_ids: p.imageFileIds ?? [],
          image_fingerprints: p.imageFingerprints ?? [],
          estimated_value: p.estimatedValue ?? null,
          no_resale_consent_at: p.noResaleConsentAt ?? null,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async update(id: string, input: UpdateSoukItemInput): Promise<Result<SoukItem>> {
      const parsed = UpdateSoukItemInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_SOUK_ITEM', parsed.error) };
      for (const field of UPDATE_FORBIDDEN) {
        if (parsed.data[field] !== undefined) {
          return { ok: false, error: forbidden('SOUK_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const p = parsed.data;
      const patch: Row = { updated_at: new Date().toISOString() };
      if (p.titleKey !== undefined) patch.title_key = p.titleKey;
      if (p.title !== undefined) patch.title = p.title;
      if (p.category !== undefined) patch.category = p.category;
      if (p.description !== undefined) patch.description = p.description;
      if (p.condition !== undefined) patch.condition = p.condition;
      if (p.governorateId !== undefined) patch.governorate_id = p.governorateId;
      if (p.districtId !== undefined) patch.district_id = p.districtId;
      if (p.deliveryMethod !== undefined) patch.delivery_method = p.deliveryMethod;
      if (p.imageFileIds !== undefined) patch.image_file_ids = p.imageFileIds;
      if (p.imageFingerprints !== undefined) patch.image_fingerprints = p.imageFingerprints;
      if (p.estimatedValue !== undefined) patch.estimated_value = p.estimatedValue;
      if (p.noResaleConsentAt !== undefined) patch.no_resale_consent_at = p.noResaleConsentAt;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
    /** ARCHIVE. Reservation / handover / expiry stay system-owned. */
    async delete(id: string): Promise<Result<void>> {
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { error } = await table().update({ deleted_at: new Date().toISOString() }).eq('id', id);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: undefined };
    },
  });
}
