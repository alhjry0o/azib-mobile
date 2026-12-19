// The assistance catalog is server-authored: 0023 grants SELECT only.
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { forbidden, mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, text, type Row } from '@/adapters/supabase/rows';
import type {
  CreateProgramInput, Program, ProgramRepository, UpdateProgramInput,
} from '../contracts/program';
import type { ListQuery, PagedResult } from '../types';

function map(row: Row): Program {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    nameKey: text(c.nameKey),
    descriptionKey: text(c.descriptionKey),
    status: c.status as Program['status'],
    minAmount: Number(c.minAmount ?? 0),
    maxAmount: Number(c.maxAmount ?? 0),
    currency: 'YER' as const,
    ...(c.kind != null && { kind: c.kind as Program['kind'] }),
  });
}

export function createSupabaseProgramRepository(client: SupabaseClient): ProgramRepository {
  const readOnly = <T,>(): Result<T> => ({ ok: false, error: forbidden('CATALOG_READ_ONLY') });
  return Object.freeze({
    async getById(id: string): Promise<Result<Program | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await client
        .from('assistance_programs').select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<Program>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await client
        .from('assistance_programs')
        .select('*', { count: 'exact' })
        .range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async create(_input: CreateProgramInput): Promise<Result<Program>> { return readOnly(); },
    async update(_id: string, _input: UpdateProgramInput): Promise<Result<Program>> { return readOnly(); },
    async delete(_id: string): Promise<Result<void>> { return readOnly(); },
  });
}
