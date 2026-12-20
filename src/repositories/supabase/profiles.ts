import type { Result } from '@/core/result';
import { CreateProfileInputSchema, UpdateProfileInputSchema } from '@/schemas/profile';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, isNoRows, mapDbError, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  CreateProfileInput, Profile, ProfileListQuery, ProfileRepository, UpdateProfileInput,
} from '../contracts/profile';
import type { PagedResult } from '../types';

function map(row: Row): Profile {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    userId: text(c.userId),
    displayName: text(c.displayName),
    gender: c.gender as Profile['gender'],
    maritalStatus: c.maritalStatus as Profile['maritalStatus'],
    city: textOrNull(c.city),
    phone: textOrNull(c.phone),
  });
}

export function createSupabaseProfileRepository(client: SupabaseClient): ProfileRepository {
  const table = () => client.from('profiles');
  return Object.freeze({
    async getById(id: string): Promise<Result<Profile | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').is('deleted_at', null).eq('id', id).maybeSingle();
      if (error) return { ok: false, error: isNoRows(error) ? mapDbError(error) : mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async getByUserId(userId: string): Promise<Result<Profile | null>> {
      if (!isUuid(userId)) return { ok: true, value: null };
      const { data, error } = await table().select('*').is('deleted_at', null).eq('user_id', userId).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async create(input: CreateProfileInput): Promise<Result<Profile>> {
      const parsed = CreateProfileInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_PROFILE', parsed.error) };
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.userId !== uid) return { ok: false, error: forbidden('NOT_PROFILE_OWNER') };
      const { data, error } = await table()
        .insert({
          user_id: uid,
          display_name: parsed.data.displayName,
          gender: parsed.data.gender,
          marital_status: parsed.data.maritalStatus,
          city: parsed.data.city ?? null,
          phone: parsed.data.phone ?? null,
          data_origin: 'real',
        })
        .select('*')
        .single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async update(id: string, input: UpdateProfileInput): Promise<Result<Profile>> {
      const parsed = UpdateProfileInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_PROFILE', parsed.error) };
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const patch: Row = { updated_at: new Date().toISOString() };
      if (parsed.data.displayName !== undefined) patch.display_name = parsed.data.displayName;
      if (parsed.data.gender !== undefined) patch.gender = parsed.data.gender;
      if (parsed.data.maritalStatus !== undefined) patch.marital_status = parsed.data.maritalStatus;
      if (parsed.data.city !== undefined) patch.city = parsed.data.city;
      if (parsed.data.phone !== undefined) patch.phone = parsed.data.phone;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
    /** ARCHIVE, never a hard delete. RLS then hides the row => getById null. */
    async delete(id: string): Promise<Result<void>> {
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { error } = await table()
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: undefined };
    },
    async list(query?: ProfileListQuery): Promise<Result<PagedResult<Profile>>> {
      const { limit, offset } = rangeOf(query);
      let request = table().select('*', { count: 'exact' }).is('deleted_at', null);
      if (query?.city) request = request.eq('city', query.city);
      if (query?.maritalStatus) request = request.eq('marital_status', query.maritalStatus);
      const { data, error, count } = await request.range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
  });
}
