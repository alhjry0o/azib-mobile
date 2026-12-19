// Only the whitelisted public projection is readable (0043). No client write.
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { forbidden, mapDbError } from '@/adapters/supabase/errors';
import { text, type Row } from '@/adapters/supabase/rows';
import type { Settings, SettingsRepository } from '../contracts/settings';

export const PUBLIC_SETTINGS_KEY = 'system_settings';

export function createSupabaseSettingsRepository(client: SupabaseClient): SettingsRepository {
  return Object.freeze({
    async get(key: string): Promise<Result<Settings | null>> {
      if (key !== PUBLIC_SETTINGS_KEY) return { ok: true, value: null };
      const { data, error } = await client
        .from('public_settings').select('key,value,updated_at').eq('key', key).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: true, value: null };
      const row = data as Row;
      return {
        ok: true,
        value: Object.freeze({
          key: text(row.key),
          value: (row.value ?? {}) as Readonly<Record<string, unknown>>,
          updatedAt: text(row.updated_at),
        }),
      };
    },
    async update(_key: string, _value: Readonly<Record<string, unknown>>): Promise<Result<Settings>> {
      return { ok: false, error: forbidden('SETTINGS_SERVER_AUTHORED') };
    },
  });
}
