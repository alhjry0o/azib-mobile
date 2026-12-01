import type { Result } from '@/core/result';
import type { BaseEntity } from '../types';

export interface ArticleSave extends BaseEntity {
  readonly userId: string;
  readonly articleSlug: string;
}

/** Saved articles are private to their owner (per-owner isolation). */
export interface LearnEngagementRepository {
  save(userId: string, articleSlug: string): Promise<Result<ArticleSave>>;
  unsave(userId: string, articleSlug: string): Promise<Result<void>>;
  listSaved(userId: string): Promise<Result<readonly ArticleSave[]>>;
}
