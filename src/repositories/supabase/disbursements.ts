import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { forbidden, mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  CreateDisbursementInput, Disbursement, DisbursementActor, DisbursementEvent,
  DisbursementRepository,
} from '../contracts/disbursement';
import type { ListQuery, PagedResult } from '../types';

function map(row: Row): Disbursement {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    applicationId: text(c.applicationId),
    amount: Number(c.amount ?? 0),
    currency: 'YER' as const,
    status: c.status as Disbursement['status'],
    providerReference: textOrNull(c.providerReference),
    makerId: textOrNull(c.makerId),
    checkerId: textOrNull(c.checkerId),
    approvedAt: textOrNull(c.approvedAt),
    paidAt: textOrNull(c.paidAt),
    beneficiaryConfirmedAt: textOrNull(c.beneficiaryConfirmedAt),
    rejectionReasonKey: textOrNull(c.rejectionReasonKey),
    disputeNote: textOrNull(c.disputeNote),
  });
}

export function createSupabaseDisbursementRepository(
  client: SupabaseClient,
): DisbursementRepository {
  const table = () => client.from('disbursements');
  const byId = async (id: string): Promise<Result<Disbursement | null>> => {
    if (!isUuid(id)) return { ok: true, value: null };
    const { data, error } = await table().select('*').eq('id', id).maybeSingle();
    if (error) return { ok: false, error: mapDbError(error) };
    return { ok: true, value: data ? map(data as Row) : null };
  };
  return Object.freeze({
    getById: byId,
    async list(query?: ListQuery): Promise<Result<PagedResult<Disbursement>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async listByApplication(applicationId: string): Promise<Result<PagedResult<Disbursement>>> {
      if (!isUuid(applicationId)) return { ok: true, value: page([], 0, 20, 0) };
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).eq('application_id', applicationId);
      if (error) return { ok: false, error: mapDbError(error) };
      const items = (data ?? []).map((r) => map(r as Row));
      return { ok: true, value: page(items, count ?? items.length, items.length || 20, 0) };
    },
    /** Proposing/approving/paying is staff-only: no client INSERT grant. */
    async create(_input: CreateDisbursementInput): Promise<Result<Disbursement>> {
      return { ok: false, error: forbidden('DISBURSEMENT_CREATE_STAFF_ONLY') };
    },
    async advance(
      id: string,
      event: DisbursementEvent,
      actor: DisbursementActor,
    ): Promise<Result<Disbursement>> {
      const beneficiary =
        actor === 'beneficiary' &&
        (event.type === 'beneficiary_confirm' || event.type === 'beneficiary_dispute');
      if (!beneficiary) return { ok: false, error: forbidden('CLIENT_WRITE_FORBIDDEN') };
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { error } = await client.rpc('confirm_disbursement_received', {
        p_disbursement_id: id,
        p_outcome: event.type === 'beneficiary_confirm' ? 'confirmed' : 'disputed',
        p_note: event.type === 'beneficiary_dispute' ? event.note : null,
      });
      if (error) return { ok: false, error: mapDbError(error) };
      const found = await byId(id);
      if (!found.ok) return found;
      if (!found.value) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: found.value };
    },
  });
}
