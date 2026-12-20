import type { Result } from '@/core/result';
import { CreatePartnerInputSchema, UpdatePartnerInputSchema } from '@/schemas/partner';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, numberOrNull, page, rangeOf, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type { CreatePartnerInput, Partner, PartnerRepository, UpdatePartnerInput } from '../contracts/partner';
import type { ListQuery, PagedResult } from '../types';

/** Not client-writable (0039): status and every verification-derived field. */
const FORBIDDEN: readonly (keyof UpdatePartnerInput)[] = Object.freeze([
  'status', 'ownerId', 'verificationId', 'verifiedAt', 'reverifyAfter',
  'rejectionReasonKey', 'suspensionReasonKey',
]);

function map(row: Row): Partner {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    displayName: text(c.displayName),
    category: text(c.category),
    status: c.status as Partner['status'],
    ownerId: textOrNull(c.ownerId),
    description: textOrNull(c.description),
    governorateId: textOrNull(c.governorateId),
    districtId: textOrNull(c.districtId),
    city: textOrNull(c.city),
    contactPhone: textOrNull(c.contactPhone),
    whatsapp: textOrNull(c.whatsapp),
    imageFileIds: strings(c.imageFileIds),
    termsAcceptedAt: textOrNull(c.termsAcceptedAt),
    verificationId: textOrNull(c.verificationId),
    verifiedAt: textOrNull(c.verifiedAt),
    reverifyAfter: textOrNull(c.reverifyAfter),
    rejectionReasonKey: textOrNull(c.rejectionReasonKey),
    suspensionReasonKey: textOrNull(c.suspensionReasonKey),
    latitude: numberOrNull(c.latitude),
    longitude: numberOrNull(c.longitude),
  });
}

export function createSupabasePartnerRepository(client: SupabaseClient): PartnerRepository {
  const table = () => client.from('partner_businesses');
  // partners_owner has NO deleted_at filter, so archived rows are excluded here.
  const live = () => table().select('*').is('deleted_at', null);
  return Object.freeze({
    async getById(id: string): Promise<Result<Partner | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await live().eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<Partner>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).is('deleted_at', null)
        .range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async create(input: CreatePartnerInput): Promise<Result<Partner>> {
      const parsed = CreatePartnerInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_PARTNER', parsed.error) };
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.ownerId != null && parsed.data.ownerId !== uid) {
        return { ok: false, error: forbidden('NOT_PARTNER_OWNER') };
      }
      const { data, error } = await table()
        .insert({
          owner_id: uid,
          display_name: parsed.data.displayName,
          category: parsed.data.category,
          description: parsed.data.description ?? null,
          governorate_id: parsed.data.governorateId ?? null,
          district_id: parsed.data.districtId ?? null,
          city: parsed.data.city ?? null,
          contact_phone: parsed.data.contactPhone ?? null,
          whatsapp: parsed.data.whatsapp ?? null,
          image_file_ids: parsed.data.imageFileIds ?? [],
          terms_accepted_at: parsed.data.termsAcceptedAt ?? null,
          latitude: parsed.data.latitude ?? null,
          longitude: parsed.data.longitude ?? null,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async update(id: string, input: UpdatePartnerInput): Promise<Result<Partner>> {
      const parsed = UpdatePartnerInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_PARTNER', parsed.error) };
      for (const field of FORBIDDEN) {
        if (parsed.data[field] !== undefined) {
          return { ok: false, error: forbidden('PARTNER_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const p = parsed.data;
      const patch: Row = { updated_at: new Date().toISOString() };
      if (p.displayName !== undefined) patch.display_name = p.displayName;
      if (p.category !== undefined) patch.category = p.category;
      if (p.description !== undefined) patch.description = p.description;
      if (p.governorateId !== undefined) patch.governorate_id = p.governorateId;
      if (p.districtId !== undefined) patch.district_id = p.districtId;
      if (p.city !== undefined) patch.city = p.city;
      if (p.contactPhone !== undefined) patch.contact_phone = p.contactPhone;
      if (p.whatsapp !== undefined) patch.whatsapp = p.whatsapp;
      if (p.imageFileIds !== undefined) patch.image_file_ids = p.imageFileIds;
      if (p.termsAcceptedAt !== undefined) patch.terms_accepted_at = p.termsAcceptedAt;
      if (p.latitude !== undefined) patch.latitude = p.latitude;
      if (p.longitude !== undefined) patch.longitude = p.longitude;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
    /** ARCHIVE. No DELETE grant exists; reads exclude archived rows. */
    async delete(id: string): Promise<Result<void>> {
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { error } = await table()
        .update({ deleted_at: new Date().toISOString() }).eq('id', id);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: undefined };
    },
  });
}
