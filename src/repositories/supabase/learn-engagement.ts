// saved_items with kind='article'. ref_id is the article SLUG (text), not a
// uuid, so the shared helper is told uuidRef:false. The unique constraint
// (user_id, kind, ref_id) from 0030 makes saving idempotent.
import type { Result } from '@/core/result';
import { CreateArticleSaveInputSchema } from '@/schemas/learn-engagement';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, text, type Row } from '@/adapters/supabase/rows';
import type { ArticleSave, LearnEngagementRepository } from '../contracts/learn-engagement';
import { assertSaver, listSavedItems, saveItem, unsaveItem } from './saved-items';

const SLUG_REF = { uuidRef: false } as const;

function toSave(row: Row): ArticleSave {
  const c = camelise(row);
  return Object.freeze({ ...baseOf(c), userId: text(c.userId), articleSlug: text(c.refId) });
}

export function createSupabaseLearnEngagementRepository(
  client: SupabaseClient,
): LearnEngagementRepository {
  return Object.freeze({
    async save(userId: string, articleSlug: string): Promise<Result<ArticleSave>> {
      const parsed = CreateArticleSaveInputSchema.safeParse({ userId, articleSlug });
      if (!parsed.success) return { ok: false, error: validation('INVALID_ARTICLE_SAVE', parsed.error) };
      const uid = await currentUserId(client);
      const allowed = assertSaver(userId, uid);
      if (!allowed.ok) return allowed;
      const saved = await saveItem(client, 'article', userId, parsed.data.articleSlug, SLUG_REF);
      if (!saved.ok) return saved;
      return { ok: true, value: toSave(saved.value) };
    },
    async unsave(userId: string, articleSlug: string): Promise<Result<void>> {
      const parsed = CreateArticleSaveInputSchema.safeParse({ userId, articleSlug });
      if (!parsed.success) return { ok: false, error: validation('INVALID_ARTICLE_SAVE', parsed.error) };
      const uid = await currentUserId(client);
      const allowed = assertSaver(userId, uid);
      if (!allowed.ok) return allowed;
      return unsaveItem(client, 'article', userId, parsed.data.articleSlug, SLUG_REF);
    },
    async listSaved(userId: string): Promise<Result<readonly ArticleSave[]>> {
      const listed = await listSavedItems(client, 'article', userId);
      if (!listed.ok) return listed;
      return { ok: true, value: listed.value.map(toSave) };
    },
  });
}
