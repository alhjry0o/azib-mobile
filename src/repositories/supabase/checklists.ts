// Same declared constraint as budget-plans: deleted_at exists (0048) but is
// NOT client-writable; table-level DELETE is granted, so delete is a HARD
// DELETE of the owner's own checklist. Reads exclude account-archived rows.
import type { Result } from '@/core/result';
import { CreateChecklistInputSchema, UpdateChecklistInputSchema } from '@/schemas/checklist';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, text, type Row } from '@/adapters/supabase/rows';
import { jsonArray } from './json';
import type {
  Checklist, ChecklistItem, ChecklistRepository, CreateChecklistInput, UpdateChecklistInput,
} from '../contracts/checklist';
import type { ListQuery, PagedResult } from '../types';

function map(row: Row): Checklist {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    ownerId: text(c.ownerId),
    templateKey: text(c.templateKey),
    titleKey: text(c.titleKey),
    items: jsonArray<ChecklistItem>(c.items),
  });
}

export function createSupabaseChecklistRepository(client: SupabaseClient): ChecklistRepository {
  const table = () => client.from('checklists');
  return Object.freeze({
    async getById(id: string): Promise<Result<Checklist | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table()
        .select('*').eq('id', id).is('deleted_at', null).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<Checklist>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).is('deleted_at', null)
        .order('created_at', { ascending: true })
        .range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async listByOwner(ownerId: string): Promise<Result<readonly Checklist[]>> {
      if (!isUuid(ownerId)) return { ok: true, value: [] };
      const { data, error } = await table()
        .select('*').eq('owner_id', ownerId).is('deleted_at', null)
        .order('created_at', { ascending: true });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async create(input: CreateChecklistInput): Promise<Result<Checklist>> {
      const parsed = CreateChecklistInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_CHECKLIST', parsed.error) };
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.ownerId !== uid) return { ok: false, error: forbidden('NOT_CHECKLIST_OWNER') };
      const p = parsed.data;
      const { data, error } = await table()
        .insert({
          owner_id: uid,
          template_key: p.templateKey,
          title_key: p.titleKey,
          items: p.items ?? [],
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async update(id: string, input: UpdateChecklistInput): Promise<Result<Checklist>> {
      const parsed = UpdateChecklistInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_CHECKLIST', parsed.error) };
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const patch: Row = { updated_at: new Date().toISOString() };
      if (parsed.data.titleKey !== undefined) patch.title_key = parsed.data.titleKey;
      if (parsed.data.items !== undefined) patch.items = parsed.data.items;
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
