import type { Result } from '@/core/result';
import { CreateOfferInputSchema, UpdateOfferInputSchema } from '@/schemas/offer';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { forbidden, mapDbError, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, numberOrNull, page, rangeOf, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type { CreateOfferInput, Offer, OfferRepository, UpdateOfferInput } from '../contracts/offer';
import type { ListQuery, PagedResult } from '../types';

const FORBIDDEN: readonly (keyof UpdateOfferInput)[] = Object.freeze([
  'status', 'rejectionReasonKey', 'publishedAt',
]);

function map(row: Row): Offer {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    partnerId: text(c.partnerId),
    titleKey: text(c.titleKey),
    discountPercent: Number(c.discountPercent ?? 0),
    status: c.status as Offer['status'],
    title: textOrNull(c.title),
    discountType: (c.discountType ?? undefined) as Offer['discountType'],
    discountValue: numberOrNull(c.discountValue),
    discountPlaceholder: c.discountPlaceholder === true,
    audience: (c.audience ?? undefined) as Offer['audience'],
    products: strings(c.products),
    terms: textOrNull(c.terms),
    validFrom: textOrNull(c.validFrom),
    validUntil: textOrNull(c.validUntil),
    imageFileIds: strings(c.imageFileIds),
    category: textOrNull(c.category),
    governorateId: textOrNull(c.governorateId),
    rejectionReasonKey: textOrNull(c.rejectionReasonKey),
    publishedAt: textOrNull(c.publishedAt),
    reviewRequestedAt: textOrNull(c.reviewRequestedAt),
  });
}

export function createSupabaseOfferRepository(client: SupabaseClient): OfferRepository {
  const table = () => client.from('partner_offers');
  return Object.freeze({
    async getById(id: string): Promise<Result<Offer | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('id', id).is('deleted_at', null).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<Offer>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).is('deleted_at', null)
        .range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async create(input: CreateOfferInput): Promise<Result<Offer>> {
      const parsed = CreateOfferInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_OFFER', parsed.error) };
      const p = parsed.data;
      // RLS offers_owner requires owns_partner(partner_id); a foreign partner
      // is refused by Postgres with 42501 before any row is written.
      const { data, error } = await table()
        .insert({
          partner_id: p.partnerId,
          title_key: p.titleKey,
          title: p.title ?? null,
          discount_percent: p.discountPercent,
          discount_type: p.discountType ?? null,
          discount_value: p.discountValue ?? null,
          discount_placeholder: p.discountPlaceholder ?? false,
          audience: p.audience ?? null,
          products: p.products ?? [],
          terms: p.terms ?? null,
          valid_from: p.validFrom ?? null,
          valid_until: p.validUntil ?? null,
          image_file_ids: p.imageFileIds ?? [],
          category: p.category ?? null,
          governorate_id: p.governorateId ?? null,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async update(id: string, input: UpdateOfferInput): Promise<Result<Offer>> {
      const parsed = UpdateOfferInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_OFFER', parsed.error) };
      for (const field of FORBIDDEN) {
        if (parsed.data[field] !== undefined) {
          return { ok: false, error: forbidden('OFFER_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const p = parsed.data;
      const patch: Row = { updated_at: new Date().toISOString() };
      if (p.titleKey !== undefined) patch.title_key = p.titleKey;
      if (p.title !== undefined) patch.title = p.title;
      if (p.discountPercent !== undefined) patch.discount_percent = p.discountPercent;
      if (p.discountType !== undefined) patch.discount_type = p.discountType;
      if (p.discountValue !== undefined) patch.discount_value = p.discountValue;
      if (p.discountPlaceholder !== undefined) patch.discount_placeholder = p.discountPlaceholder;
      if (p.audience !== undefined) patch.audience = p.audience;
      if (p.products !== undefined) patch.products = p.products;
      if (p.terms !== undefined) patch.terms = p.terms;
      if (p.validFrom !== undefined) patch.valid_from = p.validFrom;
      if (p.validUntil !== undefined) patch.valid_until = p.validUntil;
      if (p.imageFileIds !== undefined) patch.image_file_ids = p.imageFileIds;
      if (p.category !== undefined) patch.category = p.category;
      if (p.governorateId !== undefined) patch.governorate_id = p.governorateId;
      if (p.reviewRequestedAt !== undefined) patch.review_requested_at = p.reviewRequestedAt;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
    /** ARCHIVE. published_at / status stay server-owned. */
    async delete(id: string): Promise<Result<void>> {
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { error } = await table().update({ deleted_at: new Date().toISOString() }).eq('id', id);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: undefined };
    },
  });
}
