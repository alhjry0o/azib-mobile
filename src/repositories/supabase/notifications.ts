// B19 RESOLVED from 0039: INSERT *is* granted to the owner, so create works for
// the caller's own userId. Creating for another user is refused before writing.
import type { Result } from '@/core/result';
import { CreateInAppNotificationInputSchema } from '@/schemas/notification';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  CreateInAppNotificationInput, InAppNotification, NotificationRepository,
} from '../contracts/notification';
import type { ListQuery, PagedResult } from '../types';

function map(row: Row): InAppNotification {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    userId: text(c.userId),
    titleKey: text(c.titleKey),
    bodyKey: text(c.bodyKey),
    read: c.read === true,
    type: textOrNull(c.type),
    priority: (c.priority ?? null) as InAppNotification['priority'],
    category: textOrNull(c.category),
    deepLink: textOrNull(c.deepLink),
    bodyParams: (c.bodyParams ?? null) as InAppNotification['bodyParams'],
  });
}

export function createSupabaseNotificationRepository(
  client: SupabaseClient,
): NotificationRepository {
  const table = () => client.from('notifications');
  return Object.freeze({
    async getById(id: string): Promise<Result<InAppNotification | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<InAppNotification>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async create(input: CreateInAppNotificationInput): Promise<Result<InAppNotification>> {
      const parsed = CreateInAppNotificationInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_NOTIFICATION', parsed.error) };
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.userId !== uid) return { ok: false, error: forbidden('NOT_NOTIFICATION_OWNER') };
      const { data, error } = await table()
        .insert({
          user_id: uid,
          title_key: parsed.data.titleKey,
          body_key: parsed.data.bodyKey,
          type: parsed.data.type ?? null,
          priority: parsed.data.priority ?? null,
          category: parsed.data.category ?? null,
          deep_link: parsed.data.deepLink ?? null,
          body_params: parsed.data.bodyParams ?? null,
          data_origin: 'real',
        })
        .select('*')
        .single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    async markRead(id: string): Promise<Result<InAppNotification>> {
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { data, error } = await table()
        .update({ read: true, updated_at: new Date().toISOString() })
        .eq('id', id).select('*').maybeSingle();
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
