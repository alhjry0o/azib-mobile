import type { Result } from '@/core/result';
import type { BaseEntity, ListQuery, PagedResult, ReadOnlyRepository } from '../types';

// P15.1 extends additively. The repository stays READ-ONLY: content is authored
// and approved by humans (HRD P15 §3), never created from the client.
// Every new field is OPTIONAL so the existing 7-field seed stays valid.
export interface ContentRecord extends BaseEntity {
  readonly slug: string;
  readonly titleKey: string;
  readonly bodyKey: string;
  readonly category?: string | null;
  /** Markdown body as an i18n key. Rendered by the internal safe renderer. */
  readonly bodyMarkdownKey?: string | null;
  readonly summaryKey?: string | null;
  readonly readingMinutes?: number | null;
  /** External video URL. Must pass the allowlist before it is ever opened. */
  readonly videoUrl?: string | null;
  /** Approval fields shown inside the article (HRD P15 §4). */
  readonly reviewerName?: string | null;
  readonly reviewedAt?: string | null;
  readonly sourceKeys?: readonly string[];
}

export interface ContentRepository extends ReadOnlyRepository<ContentRecord> {
  getBySlug(slug: string): Promise<Result<ContentRecord | null>>;
  list(query?: ListQuery): Promise<Result<PagedResult<ContentRecord>>>;
}
