import type { Result } from '@/core/result';
import { CreateJobInputSchema, UpdateJobInputSchema } from '@/schemas/job';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, numberOrNull, page, rangeOf, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type { CreateJobInput, Job, JobRepository, UpdateJobInput } from '../contracts/job';
import type { ListQuery, PagedResult } from '../types';

const UPDATE_FORBIDDEN: readonly (keyof UpdateJobInput)[] = Object.freeze([
  'status', 'partnerId', 'publisherId', 'publisherName',
  'publisherTermsAcceptedAt', 'expiresAt', 'rejectionReasonKey',
]);

function map(row: Row): Job {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    titleKey: text(c.titleKey),
    partnerId: textOrNull(c.partnerId),
    status: c.status as Job['status'],
    publisherId: textOrNull(c.publisherId),
    publisherName: textOrNull(c.publisherName),
    publisherTermsAcceptedAt: textOrNull(c.publisherTermsAcceptedAt),
    title: textOrNull(c.title),
    description: textOrNull(c.description),
    category: textOrNull(c.category),
    governorateId: textOrNull(c.governorateId),
    districtId: textOrNull(c.districtId),
    workType: (c.workType ?? undefined) as Job['workType'],
    schedule: (c.schedule ?? undefined) as Job['schedule'],
    salaryMin: numberOrNull(c.salaryMin),
    salaryMax: numberOrNull(c.salaryMax),
    requirements: strings(c.requirements),
    applicationMethod: (c.applicationMethod ?? undefined) as Job['applicationMethod'],
    applicationInstructions: textOrNull(c.applicationInstructions),
    deadline: textOrNull(c.deadline),
    expiresAt: textOrNull(c.expiresAt),
    rejectionReasonKey: textOrNull(c.rejectionReasonKey),
  });
}

export function createSupabaseJobRepository(client: SupabaseClient): JobRepository {
  const table = () => client.from('job_opportunities');
  return Object.freeze({
    async getById(id: string): Promise<Result<Job | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('id', id).is('deleted_at', null).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<Job>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).is('deleted_at', null)
        .range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async create(input: CreateJobInput): Promise<Result<Job>> {
      const parsed = CreateJobInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_JOB', parsed.error) };
      if (parsed.data.status !== undefined) {
        return { ok: false, error: forbidden('JOB_STATUS_WRITE_FORBIDDEN') };
      }
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.publisherId != null && parsed.data.publisherId !== uid) {
        return { ok: false, error: forbidden('NOT_PUBLISHER') };
      }
      const p = parsed.data;
      const { data, error } = await table()
        .insert({
          title_key: p.titleKey,
          title: p.title ?? null,
          partner_id: p.partnerId ?? null,
          // RLS jobs_publisher requires publisher_id = auth.uid().
          publisher_id: uid,
          publisher_name: p.publisherName ?? null,
          publisher_terms_accepted_at: p.publisherTermsAcceptedAt ?? null,
          description: p.description ?? null,
          category: p.category ?? null,
          governorate_id: p.governorateId ?? null,
          district_id: p.districtId ?? null,
          work_type: p.workType ?? null,
          schedule: p.schedule ?? null,
          salary_min: p.salaryMin ?? null,
          salary_max: p.salaryMax ?? null,
          requirements: p.requirements ?? [],
          application_method: p.applicationMethod ?? null,
          application_instructions: p.applicationInstructions ?? null,
          deadline: p.deadline ?? null,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async update(id: string, input: UpdateJobInput): Promise<Result<Job>> {
      const parsed = UpdateJobInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_JOB', parsed.error) };
      for (const field of UPDATE_FORBIDDEN) {
        if (parsed.data[field] !== undefined) {
          return { ok: false, error: forbidden('JOB_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const p = parsed.data;
      const patch: Row = { updated_at: new Date().toISOString() };
      if (p.titleKey !== undefined) patch.title_key = p.titleKey;
      if (p.title !== undefined) patch.title = p.title;
      if (p.description !== undefined) patch.description = p.description;
      if (p.category !== undefined) patch.category = p.category;
      if (p.governorateId !== undefined) patch.governorate_id = p.governorateId;
      if (p.districtId !== undefined) patch.district_id = p.districtId;
      if (p.workType !== undefined) patch.work_type = p.workType;
      if (p.schedule !== undefined) patch.schedule = p.schedule;
      if (p.salaryMin !== undefined) patch.salary_min = p.salaryMin;
      if (p.salaryMax !== undefined) patch.salary_max = p.salaryMax;
      if (p.requirements !== undefined) patch.requirements = p.requirements;
      if (p.applicationMethod !== undefined) patch.application_method = p.applicationMethod;
      if (p.applicationInstructions !== undefined) patch.application_instructions = p.applicationInstructions;
      if (p.deadline !== undefined) patch.deadline = p.deadline;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
    /** ARCHIVE. Closing / expiring a job stays server-owned. */
    async delete(id: string): Promise<Result<void>> {
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { error } = await table().update({ deleted_at: new Date().toISOString() }).eq('id', id);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: undefined };
    },
  });
}
