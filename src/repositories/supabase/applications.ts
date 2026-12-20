import type { Result } from '@/core/result';
import { CreateApplicationInputSchema, UpdateApplicationInputSchema } from '@/schemas/application';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, notConnected, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  Application, ApplicationListQuery, ApplicationRepository, ApplicationStatus,
  CreateApplicationInput, UpdateApplicationInput,
} from '../contracts/application';
import type { PagedResult } from '../types';

/** Reviewer-owned fields. Column grants forbid them, so refuse BEFORE writing. */
const REVIEWER_FIELDS: readonly (keyof UpdateApplicationInput)[] = Object.freeze([
  'evaluation', 'infoRequest', 'decision', 'appeal', 'appealStatus', 'disbursementStatus',
]);

function map(row: Row): Application {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    applicantId: text(c.applicantId),
    programId: text(c.programId),
    status: c.status as ApplicationStatus,
    appealStatus: c.appealStatus as Application['appealStatus'],
    disbursementStatus: c.disbursementStatus as Application['disbursementStatus'],
    requestedAmount: Number(c.requestedAmount ?? 0),
    currency: 'YER' as const,
    notes: textOrNull(c.notes),
    reviewerNote: textOrNull(c.reviewerNote),
    referenceNumber: textOrNull(c.referenceNumber),
    submittedAt: textOrNull(c.submittedAt),
    payload: (c.payload ?? null) as Application['payload'],
    // scoreVisibility is 'hidden': eligibility_assessments has NO client grant.
    evaluation: null,
    infoRequest: (c.infoRequest ?? null) as Application['infoRequest'],
    decision: (c.decision ?? null) as Application['decision'],
    appeal: (c.appeal ?? null) as Application['appeal'],
    publicationConsent: (c.publicationConsent ?? null) as Application['publicationConsent'],
  });
}

export function createSupabaseApplicationRepository(client: SupabaseClient): ApplicationRepository {
  const table = () => client.from('assistance_applications');
  return Object.freeze({
    async getById(id: string): Promise<Result<Application | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').is('deleted_at', null).eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ApplicationListQuery): Promise<Result<PagedResult<Application>>> {
      const { limit, offset } = rangeOf(query);
      let request = table().select('*', { count: 'exact' }).is('deleted_at', null);
      if (query?.status) request = request.eq('status', query.status);
      if (query?.programId) request = request.eq('program_id', query.programId);
      if (query?.applicantId) request = request.eq('applicant_id', query.applicantId);
      const { data, error, count } = await request.range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async listByApplicant(applicantId: string): Promise<Result<readonly Application[]>> {
      if (!isUuid(applicantId)) return { ok: true, value: [] };
      const { data, error } = await table().select('*').is('deleted_at', null).eq('applicant_id', applicantId);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async create(input: CreateApplicationInput): Promise<Result<Application>> {
      const parsed = CreateApplicationInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_APPLICATION', parsed.error) };
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.applicantId !== uid) return { ok: false, error: forbidden('NOT_APPLICANT') };
      const { data, error } = await table()
        .insert({
          applicant_id: uid,
          program_id: parsed.data.programId,
          requested_amount: parsed.data.requestedAmount,
          currency: 'YER',
          notes: parsed.data.notes ?? null,
          payload: parsed.data.payload ?? null,
          data_origin: 'real',
        })
        .select('*')
        .single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    /** Status is not client-writable (0023 column grants) => honest refusal. */
    async updateStatus(
      _id: string,
      _status: ApplicationStatus,
      _reviewerNote?: string,
    ): Promise<Result<Application>> {
      return { ok: false, error: forbidden('CLIENT_STATUS_WRITE_FORBIDDEN') };
    },
    async update(id: string, input: UpdateApplicationInput): Promise<Result<Application>> {
      const parsed = UpdateApplicationInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_APPLICATION', parsed.error) };
      for (const field of REVIEWER_FIELDS) {
        if (parsed.data[field] !== undefined) {
          return { ok: false, error: forbidden('REVIEWER_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const patch: Row = { updated_at: new Date().toISOString() };
      if (parsed.data.requestedAmount !== undefined) patch.requested_amount = parsed.data.requestedAmount;
      if (parsed.data.notes !== undefined) patch.notes = parsed.data.notes;
      if (parsed.data.payload !== undefined) patch.payload = parsed.data.payload;
      if (parsed.data.publicationConsent !== undefined) {
        patch.publication_consent = parsed.data.publicationConsent;
      }
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
    /**
     * submit_application() CREATES a request atomically; there is no RPC that
     * submits an existing draft. DECLARED OPEN ITEM (joins B18).
     */
    async submit(_id: string): Promise<Result<Application>> {
      return { ok: false, error: notConnected('SUBMIT_DRAFT_RPC_MISSING') };
    },
    /** ARCHIVE, never a hard delete. RLS then hides the row => getById null. */
    async delete(id: string): Promise<Result<void>> {
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { error } = await table().update({ deleted_at: new Date().toISOString() }).eq('id', id);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: undefined };
    },
  });
}
