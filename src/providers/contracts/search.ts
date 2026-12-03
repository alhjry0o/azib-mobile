// SearchProvider contract. Backed by a normalised in-memory index in demo,
// by Postgres FTS in backend (P18).
import type { Result } from '@/core/result';
import type { ProviderBase } from '../types';

export interface SearchHit<T = Record<string, unknown>> {
  readonly id: string;
  readonly score: number;
  readonly item: T;
}

export interface SearchQuery {
  readonly text: string;
  readonly limit?: number;
  readonly scope?: string;
}

/**
 * P16.3 — a PUBLIC PROJECTION supplied by the caller. The provider only
 * filters it; ranking/filters/highlighting stay in the feature layer.
 */
export interface SearchDocumentInput {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string | null;
}

export interface SearchProvider extends ProviderBase {
  readonly name: 'search';
  query<T = Record<string, unknown>>(query: SearchQuery): Promise<Result<SearchHit<T>[]>>;
  /** Normalised (Arabic-aware) candidate filtering over public projections. */
  queryDocuments<T extends SearchDocumentInput>(
    documents: readonly T[],
    query: SearchQuery,
  ): Promise<Result<SearchHit<T>[]>>;
}
