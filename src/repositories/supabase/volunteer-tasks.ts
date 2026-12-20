import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { forbidden, mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, numberOrNull, page, rangeOf, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  CreateVolunteerTaskInput, UpdateVolunteerTaskInput, VolunteerTask, VolunteerTaskRepository,
} from '../contracts/volunteer-task';
import type { ListQuery, PagedResult } from '../types';

/** Only the volunteer's own three stamps + report are writable (0039). */
const FORBIDDEN: readonly (keyof UpdateVolunteerTaskInput)[] = Object.freeze([
  'status', 'reviewedAt', 'cancelledAt', 'timelinessScore',
  'completionScore', 'ratingNote', 'ratedBy', 'reasonKey',
]);

function map(row: Row): VolunteerTask {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    volunteerId: text(c.volunteerId),
    kind: c.kind as VolunteerTask['kind'],
    governorateId: text(c.governorateId),
    titleKey: text(c.titleKey),
    status: c.status as VolunteerTask['status'],
    acceptedAt: textOrNull(c.acceptedAt),
    declinedAt: textOrNull(c.declinedAt),
    completedAt: textOrNull(c.completedAt),
    reviewedAt: textOrNull(c.reviewedAt),
    cancelledAt: textOrNull(c.cancelledAt),
    report: textOrNull(c.report),
    timelinessScore: numberOrNull(c.timelinessScore),
    completionScore: numberOrNull(c.completionScore),
    ratingNote: textOrNull(c.ratingNote),
    ratedBy: textOrNull(c.ratedBy),
    reasonKey: textOrNull(c.reasonKey),
  });
}

export function createSupabaseVolunteerTaskRepository(
  client: SupabaseClient,
): VolunteerTaskRepository {
  const table = () => client.from('volunteer_tasks');
  return Object.freeze({
    async getById(id: string): Promise<Result<VolunteerTask | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async listByVolunteer(volunteerId: string): Promise<Result<readonly VolunteerTask[]>> {
      if (!isUuid(volunteerId)) return { ok: true, value: [] };
      const { data, error } = await table()
        .select('*').eq('volunteer_id', volunteerId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async listByRegion(governorateId: string): Promise<Result<readonly VolunteerTask[]>> {
      const { data, error } = await table()
        .select('*').eq('governorate_id', governorateId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<VolunteerTask>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    /** 0039 grants SELECT + column UPDATE only: assignment is staff-only. */
    async create(_input: CreateVolunteerTaskInput): Promise<Result<VolunteerTask>> {
      return { ok: false, error: forbidden('TASK_CREATE_STAFF_ONLY') };
    },
    async update(id: string, input: UpdateVolunteerTaskInput): Promise<Result<VolunteerTask>> {
      for (const field of FORBIDDEN) {
        if (input[field] !== undefined) {
          return { ok: false, error: forbidden('TASK_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const patch: Row = { updated_at: new Date().toISOString() };
      if (input.acceptedAt !== undefined) patch.accepted_at = input.acceptedAt;
      if (input.declinedAt !== undefined) patch.declined_at = input.declinedAt;
      if (input.completedAt !== undefined) patch.completed_at = input.completedAt;
      if (input.report !== undefined) patch.report = input.report;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
  });
}
