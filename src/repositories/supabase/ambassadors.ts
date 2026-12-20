import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  AmbassadorApplication, AmbassadorRepository, AmbassadorTask, ApplyAmbassadorInput,
  CreateAmbassadorTaskInput, UpdateAmbassadorTaskInput,
} from '../contracts/ambassador';
import type { ListQuery, PagedResult } from '../types';

/** status / decided_* / reason_key are not client-writable (0039). */
const TASK_FORBIDDEN: readonly (keyof UpdateAmbassadorTaskInput)[] = Object.freeze([
  'status', 'decidedBy', 'decidedAt', 'reasonKey',
]);

function mapApplication(row: Row): AmbassadorApplication {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    userId: text(c.userId),
    governorateIds: strings(c.governorateIds),
    motivation: text(c.motivation),
    status: c.status as AmbassadorApplication['status'],
    decidedBy: textOrNull(c.decidedBy),
    decidedAt: textOrNull(c.decidedAt),
    reasonKey: textOrNull(c.reasonKey),
  });
}

function mapTask(row: Row): AmbassadorTask {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    ambassadorId: text(c.ambassadorId),
    kind: c.kind as AmbassadorTask['kind'],
    governorateId: text(c.governorateId),
    titleKey: text(c.titleKey),
    status: c.status as AmbassadorTask['status'],
    nominatedPartnerId: textOrNull(c.nominatedPartnerId),
    photoFileIds: strings(c.photoFileIds),
    submittedAt: textOrNull(c.submittedAt),
    decidedBy: textOrNull(c.decidedBy),
    decidedAt: textOrNull(c.decidedAt),
    reasonKey: textOrNull(c.reasonKey),
  });
}

export function createSupabaseAmbassadorRepository(client: SupabaseClient): AmbassadorRepository {
  const apps = () => client.from('ambassadors');
  const tasks = () => client.from('ambassador_tasks');
  return Object.freeze({
    async getApplicationByUser(userId: string): Promise<Result<AmbassadorApplication | null>> {
      if (!isUuid(userId)) return { ok: true, value: null };
      const { data, error } = await apps().select('*').eq('user_id', userId).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? mapApplication(data as Row) : null };
    },
    async listApplications(query?: ListQuery): Promise<Result<PagedResult<AmbassadorApplication>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await apps()
        .select('*', { count: 'exact' }).range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => mapApplication(r as Row)), count ?? 0, limit, offset) };
    },
    async apply(input: ApplyAmbassadorInput): Promise<Result<AmbassadorApplication>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (input.userId !== uid) return { ok: false, error: forbidden('NOT_AMBASSADOR_OWNER') };
      if (input.motivation.trim().length === 0) {
        return { ok: false, error: mapDbError({ code: '22023' }) };
      }
      const { data, error } = await apps()
        .insert({
          user_id: uid,
          governorate_ids: input.governorateIds ?? [],
          motivation: input.motivation,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapApplication(data as Row) };
    },
    /** No status grant on ambassadors: approval is staff-only. */
    async decideApplication(
      _id: string, _decision: 'approved' | 'rejected', _decidedBy: string, _reasonKey?: string | null,
    ): Promise<Result<AmbassadorApplication>> {
      return { ok: false, error: forbidden('AMBASSADOR_DECISION_STAFF_ONLY') };
    },
    async createTask(input: CreateAmbassadorTaskInput): Promise<Result<AmbassadorTask>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (!isUuid(input.ambassadorId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      // RLS ambassador_tasks_owner requires owns_ambassador(ambassador_id).
      const { data, error } = await tasks()
        .insert({
          ambassador_id: input.ambassadorId,
          kind: input.kind,
          governorate_id: input.governorateId,
          title_key: input.titleKey,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapTask(data as Row) };
    },
    async listTasks(ambassadorId: string): Promise<Result<readonly AmbassadorTask[]>> {
      if (!isUuid(ambassadorId)) return { ok: true, value: [] };
      const { data, error } = await tasks()
        .select('*').eq('ambassador_id', ambassadorId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapTask(r as Row)) };
    },
    async listTasksByRegion(governorateId: string): Promise<Result<readonly AmbassadorTask[]>> {
      const { data, error } = await tasks()
        .select('*').eq('governorate_id', governorateId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapTask(r as Row)) };
    },
    async updateTask(id: string, input: UpdateAmbassadorTaskInput): Promise<Result<AmbassadorTask>> {
      for (const field of TASK_FORBIDDEN) {
        if (input[field] !== undefined) {
          return { ok: false, error: forbidden('AMBASSADOR_TASK_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const patch: Row = { updated_at: new Date().toISOString() };
      if (input.nominatedPartnerId !== undefined) patch.nominated_partner_id = input.nominatedPartnerId;
      if (input.photoFileIds !== undefined) patch.photo_file_ids = input.photoFileIds;
      if (input.submittedAt !== undefined) patch.submitted_at = input.submittedAt;
      const { data, error } = await tasks().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: mapTask(data as Row) };
    },
  });
}
