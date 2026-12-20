import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  CreateJobApplicationInput, JobApplication, JobApplicationRepository, UpdateJobApplicationInput,
} from '../contracts/job-application';
import type { ListQuery, PagedResult } from '../types';

/** Employer decisions and every timeline stamp are not client-writable. */
const FORBIDDEN: readonly (keyof UpdateJobApplicationInput)[] = Object.freeze([
  'status', 'viewedAt', 'shortlistedAt', 'rejectedAt', 'hiredAt',
  'withdrawnAt', 'reasonKey', 'decidedBy',
]);

function map(row: Row): JobApplication {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    jobId: text(c.jobId),
    applicantId: text(c.applicantId),
    headline: text(c.headline),
    message: text(c.message),
    cvFileId: textOrNull(c.cvFileId),
    status: c.status as JobApplication['status'],
    submittedAt: text(c.submittedAt),
    viewedAt: textOrNull(c.viewedAt),
    shortlistedAt: textOrNull(c.shortlistedAt),
    rejectedAt: textOrNull(c.rejectedAt),
    hiredAt: textOrNull(c.hiredAt),
    withdrawnAt: textOrNull(c.withdrawnAt),
    reasonKey: textOrNull(c.reasonKey),
    decidedBy: textOrNull(c.decidedBy),
  });
}

export function createSupabaseJobApplicationRepository(
  client: SupabaseClient,
): JobApplicationRepository {
  const table = () => client.from('job_applications');
  return Object.freeze({
    async getById(id: string): Promise<Result<JobApplication | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async listByJob(jobId: string): Promise<Result<readonly JobApplication[]>> {
      if (!isUuid(jobId)) return { ok: true, value: [] };
      const { data, error } = await table()
        .select('*').eq('job_id', jobId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async listByApplicant(applicantId: string): Promise<Result<readonly JobApplication[]>> {
      if (!isUuid(applicantId)) return { ok: true, value: [] };
      const { data, error } = await table()
        .select('*').eq('applicant_id', applicantId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<JobApplication>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async create(input: CreateJobApplicationInput): Promise<Result<JobApplication>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (input.applicantId !== uid) return { ok: false, error: forbidden('NOT_APPLICANT') };
      if (!isUuid(input.jobId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      if (input.headline.trim().length === 0 || input.message.trim().length === 0) {
        return { ok: false, error: mapDbError({ code: '22023' }) };
      }
      // unique(job_id, applicant_id) => 23505 maps to Conflict.
      const { data, error } = await table()
        .insert({
          job_id: input.jobId,
          applicant_id: uid,
          headline: input.headline,
          message: input.message,
          cv_file_id: input.cvFileId ?? null,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async update(id: string, input: UpdateJobApplicationInput): Promise<Result<JobApplication>> {
      for (const field of FORBIDDEN) {
        if (input[field] !== undefined) {
          return { ok: false, error: forbidden('JOB_APPLICATION_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const patch: Row = { updated_at: new Date().toISOString() };
      if (input.headline !== undefined) patch.headline = input.headline;
      if (input.message !== undefined) patch.message = input.message;
      if (input.cvFileId !== undefined) patch.cv_file_id = input.cvFileId;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
  });
}
