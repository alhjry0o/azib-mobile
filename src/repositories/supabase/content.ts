// Read-only. RLS already restricts to published + not deleted (0038).
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, numberOrNull, page, rangeOf, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type { ContentRecord, ContentRepository } from '../contracts/content';
import type { ListQuery, PagedResult } from '../types';

function map(row: Row): ContentRecord {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    slug: text(c.slug),
    titleKey: text(c.titleKey),
    bodyKey: text(c.bodyKey),
    category: textOrNull(c.category),
    bodyMarkdownKey: textOrNull(c.bodyMarkdownKey),
    summaryKey: textOrNull(c.summaryKey),
    readingMinutes: numberOrNull(c.readingMinutes),
    videoUrl: textOrNull(c.videoUrl),
    reviewerName: textOrNull(c.reviewerName),
    reviewedAt: textOrNull(c.reviewedAt),
    sourceKeys: strings(c.sourceKeys),
  });
}

export function createSupabaseContentRepository(client: SupabaseClient): ContentRepository {
  const table = () => client.from('content_articles');
  return Object.freeze({
    async getById(id: string): Promise<Result<ContentRecord | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async getBySlug(slug: string): Promise<Result<ContentRecord | null>> {
      if (slug.trim().length === 0) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('slug', slug).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<ContentRecord>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
  });
}
