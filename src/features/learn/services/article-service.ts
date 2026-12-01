import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import type { ContentRecord, ContentRepository } from '@/repositories/contracts/content';
import type { LearnEngagementRepository } from '@/repositories/contracts/learn-engagement';
import { isAllowedVideoUrl } from '../state/video-links';

export interface ArticleDeps {
  readonly content: ContentRepository;
  readonly engagement: LearnEngagementRepository;
}

/** Content is read-only: the client never authors or approves an article. */
export async function readArticle(
  deps: ArticleDeps,
  slug: string,
): Promise<Result<ContentRecord>> {
  const found = await deps.content.getBySlug(slug);
  if (!found.ok) return found;
  const record = found.value;
  if (!record) return { ok: false, error: AppError.notFound({ code: 'ARTICLE_NOT_FOUND' }) };
  return ok(record);
}

/** A video URL is only ever surfaced when it passes the allowlist. */
export function approvedVideoUrl(record: ContentRecord): string | null {
  const url = record.videoUrl ?? null;
  if (!url) return null;
  return isAllowedVideoUrl(url) ? url.trim() : null;
}

export async function saveArticle(
  deps: ArticleDeps,
  userId: string,
  slug: string,
): Promise<Result<void>> {
  if (!userId) return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
  const article = await readArticle(deps, slug);
  if (!article.ok) return article;
  const saved = await deps.engagement.save(userId, slug);
  if (!saved.ok) return saved;
  return ok(undefined);
}

export async function unsaveArticle(
  deps: ArticleDeps,
  userId: string,
  slug: string,
): Promise<Result<void>> {
  if (!userId) return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
  return deps.engagement.unsave(userId, slug);
}
