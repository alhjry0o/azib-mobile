// DECLARED: 0048 added deleted_at but granted NO UPDATE on it; 0039 grants
// table-level DELETE. So the client's only removal path is a HARD DELETE of
// its OWN plan — which is also what crud.contract.ts asserts literally.
// deleted_at stays the account-archival path (request_account_deletion), so
// every read filters it out. Plans are personal estimates, not vital records.
import type { Result } from '@/core/result';
import { CreateBudgetPlanInputSchema, UpdateBudgetPlanInputSchema } from '@/schemas/budget-plan';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import { jsonArray } from './json';
import type {
  BudgetLine, BudgetPlan, BudgetPlanRepository, CreateBudgetPlanInput, UpdateBudgetPlanInput,
} from '../contracts/budget-plan';
import type { ListQuery, PagedResult } from '../types';

function map(row: Row): BudgetPlan {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    ownerId: text(c.ownerId),
    name: text(c.name),
    lines: jsonArray<BudgetLine>(c.lines),
    savedAmount: Number(c.savedAmount ?? 0),
    targetDate: textOrNull(c.targetDate),
    currency: 'YER' as const,
  });
}

export function createSupabaseBudgetPlanRepository(client: SupabaseClient): BudgetPlanRepository {
  const table = () => client.from('budget_plans');
  return Object.freeze({
    async getById(id: string): Promise<Result<BudgetPlan | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table()
        .select('*').eq('id', id).is('deleted_at', null).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<BudgetPlan>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).is('deleted_at', null)
        .order('created_at', { ascending: true })
        .range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async listByOwner(ownerId: string): Promise<Result<readonly BudgetPlan[]>> {
      if (!isUuid(ownerId)) return { ok: true, value: [] };
      const { data, error } = await table()
        .select('*').eq('owner_id', ownerId).is('deleted_at', null)
        .order('created_at', { ascending: true });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async create(input: CreateBudgetPlanInput): Promise<Result<BudgetPlan>> {
      const parsed = CreateBudgetPlanInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_BUDGET_PLAN', parsed.error) };
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.ownerId !== uid) return { ok: false, error: forbidden('NOT_PLAN_OWNER') };
      const p = parsed.data;
      const { data, error } = await table()
        .insert({
          owner_id: uid,
          name: p.name,
          lines: p.lines ?? [],
          saved_amount: p.savedAmount ?? 0,
          target_date: p.targetDate ?? null,
          currency: 'YER',
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async update(id: string, input: UpdateBudgetPlanInput): Promise<Result<BudgetPlan>> {
      const parsed = UpdateBudgetPlanInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_BUDGET_PLAN', parsed.error) };
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const p = parsed.data;
      const patch: Row = { updated_at: new Date().toISOString() };
      if (p.name !== undefined) patch.name = p.name;
      if (p.lines !== undefined) patch.lines = p.lines;
      if (p.savedAmount !== undefined) patch.saved_amount = p.savedAmount;
      if (p.targetDate !== undefined) patch.target_date = p.targetDate;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
    async delete(id: string): Promise<Result<void>> {
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { error } = await table().delete().eq('id', id);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: undefined };
    },
  });
}
