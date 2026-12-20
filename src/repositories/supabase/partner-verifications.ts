import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  DecideVerificationInput, PartnerVerification, PartnerVerificationRepository, SubmitVerificationInput,
} from '../contracts/partner-verification';
import type { ListQuery, PagedResult } from '../types';

function map(row: Row): PartnerVerification {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    partnerId: text(c.partnerId),
    submittedBy: text(c.submittedBy),
    status: c.status as PartnerVerification['status'],
    documentFileIds: strings(c.documentFileIds),
    decidedBy: textOrNull(c.decidedBy),
    decidedAt: textOrNull(c.decidedAt),
    reasonKey: textOrNull(c.reasonKey),
    validUntil: textOrNull(c.validUntil),
  });
}

export function createSupabasePartnerVerificationRepository(
  client: SupabaseClient,
): PartnerVerificationRepository {
  const table = () => client.from('partner_verifications');
  return Object.freeze({
    async getById(id: string): Promise<Result<PartnerVerification | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async getLatest(partnerId: string): Promise<Result<PartnerVerification | null>> {
      if (!isUuid(partnerId)) return { ok: true, value: null };
      const { data, error } = await table()
        .select('*').eq('partner_id', partnerId)
        .order('created_at', { ascending: false }).limit(1).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async listByPartner(partnerId: string): Promise<Result<readonly PartnerVerification[]>> {
      if (!isUuid(partnerId)) return { ok: true, value: [] };
      const { data, error } = await table()
        .select('*').eq('partner_id', partnerId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<PartnerVerification>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async submit(input: SubmitVerificationInput): Promise<Result<PartnerVerification>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (input.submittedBy !== uid) return { ok: false, error: forbidden('NOT_SUBMITTER') };
      if (!isUuid(input.partnerId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      // RLS verifications_owner_insert additionally requires owns_partner.
      const { data, error } = await table()
        .insert({
          partner_id: input.partnerId,
          submitted_by: uid,
          document_file_ids: input.documentFileIds ?? [],
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    /** 0039 grants no UPDATE on partner_verifications: decisions are staff-only. */
    async decide(_id: string, _input: DecideVerificationInput): Promise<Result<PartnerVerification>> {
      return { ok: false, error: forbidden('VERIFICATION_DECISION_STAFF_ONLY') };
    },
  });
}
