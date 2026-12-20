import type { Result } from '@/core/result';
import { CreateVolunteerInputSchema, UpdateVolunteerInputSchema } from '@/schemas/volunteer';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type { CreateVolunteerInput, UpdateVolunteerInput, Volunteer, VolunteerRepository } from '../contracts/volunteer';
import type { ListQuery, PagedResult } from '../types';

function boolArray(value: unknown): readonly boolean[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.filter((v): v is boolean => typeof v === 'boolean');
}

function map(row: Row): Volunteer {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    userId: text(c.userId),
    skillKey: text(c.skillKey),
    status: c.status as Volunteer['status'],
    governorateIds: strings(c.governorateIds),
    skills: strings(c.skills),
    helpTypes: strings(c.helpTypes) as Volunteer['helpTypes'],
    availability: boolArray(c.availability),
    note: textOrNull(c.note),
  });
}

export function createSupabaseVolunteerRepository(client: SupabaseClient): VolunteerRepository {
  const table = () => client.from('volunteer_profiles');
  return Object.freeze({
    async getById(id: string): Promise<Result<Volunteer | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<Volunteer>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async create(input: CreateVolunteerInput): Promise<Result<Volunteer>> {
      const parsed = CreateVolunteerInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_VOLUNTEER', parsed.error) };
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.userId !== uid) return { ok: false, error: forbidden('NOT_VOLUNTEER_OWNER') };
      const p = parsed.data;
      const { data, error } = await table()
        .insert({
          user_id: uid,
          skill_key: p.skillKey,
          governorate_ids: p.governorateIds ?? [],
          skills: p.skills ?? [],
          help_types: p.helpTypes ?? [],
          availability: p.availability ?? null,
          note: p.note ?? null,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async update(id: string, input: UpdateVolunteerInput): Promise<Result<Volunteer>> {
      const parsed = UpdateVolunteerInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_VOLUNTEER', parsed.error) };
      if (parsed.data.status !== undefined) {
        return { ok: false, error: forbidden('VOLUNTEER_STATUS_WRITE_FORBIDDEN') };
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const p = parsed.data;
      const patch: Row = { updated_at: new Date().toISOString() };
      if (p.skillKey !== undefined) patch.skill_key = p.skillKey;
      if (p.governorateIds !== undefined) patch.governorate_ids = p.governorateIds;
      if (p.skills !== undefined) patch.skills = p.skills;
      if (p.helpTypes !== undefined) patch.help_types = p.helpTypes;
      if (p.availability !== undefined) patch.availability = p.availability;
      if (p.note !== undefined) patch.note = p.note;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
    /**
     * DECLARED: volunteer_profiles has NO deleted_at column and NO DELETE grant
     * (0033 / 0039). Deactivation is a status change, which is also not granted.
     * Neither is invented here.
     */
    async delete(_id: string): Promise<Result<void>> {
      return { ok: false, error: forbidden('VOLUNTEER_DELETE_NOT_SUPPORTED') };
    },
  });
}
