import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import { CreateArticleSaveInputSchema } from '@/schemas/learn-engagement';
import type {
  ArticleSave,
  LearnEngagementRepository,
} from '../contracts/learn-engagement';
import type { MockRepositoryOptions } from './profile';

export function createMockLearnEngagementRepository(
  options: MockRepositoryOptions = {},
): LearnEngagementRepository {
  const { delayMs = 0, forceErrorKind = null } = options;
  const byId = new Map<string, ArticleSave>();
  let counter = 0;

  async function simulate(): Promise<AppError | null> {
    if (delayMs > 0) await new Promise<void>((r) => setTimeout(r, delayMs));
    if (forceErrorKind) return AppError.fromKind(forceErrorKind, { code: 'MOCK_FORCED_ERROR' });
    return null;
  }

  return Object.freeze({
    async save(userId: string, articleSlug: string): Promise<Result<ArticleSave>> {
      const parsed = CreateArticleSaveInputSchema.safeParse({ userId, articleSlug });
      if (!parsed.success) {
        return { ok: false, error: AppError.validation({ cause: parsed.error }) };
      }
      const f = await simulate();
      if (f) return { ok: false, error: f };
      for (const existing of byId.values()) {
        if (existing.userId === userId && existing.articleSlug === articleSlug) {
          return ok(existing);
        }
      }
      counter += 1;
      const now = new Date().toISOString();
      const record: ArticleSave = Object.freeze({
        id: `mock-article-save-${Date.now()}-${counter}`,
        userId: parsed.data.userId,
        articleSlug: parsed.data.articleSlug,
        createdAt: now,
        updatedAt: now,
        dataOrigin: 'demo' as const,
      });
      byId.set(record.id, record);
      return ok(record);
    },

    async unsave(userId: string, articleSlug: string): Promise<Result<void>> {
      const f = await simulate();
      if (f) return { ok: false, error: f };
      for (const [key, record] of byId.entries()) {
        if (record.userId === userId && record.articleSlug === articleSlug) byId.delete(key);
      }
      return ok(undefined);
    },

    async listSaved(userId: string): Promise<Result<readonly ArticleSave[]>> {
      const f = await simulate();
      if (f) return { ok: false, error: f };
      if (!userId) return ok([]);
      return ok(Array.from(byId.values()).filter((s) => s.userId === userId));
    },
  });
}
