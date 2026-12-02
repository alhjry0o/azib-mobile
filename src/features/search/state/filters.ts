import type { SearchableType } from './allowlist';
import type { RankedHit } from './ranking';

export type SearchSort = 'relevance' | 'recent';

export interface SearchFilters {
  readonly types: readonly SearchableType[] | null;
  readonly category: string | null;
  readonly governorateId: string | null;
  readonly sort: SearchSort;
}

export const DEFAULT_SEARCH_FILTERS: SearchFilters = Object.freeze({
  types: null,
  category: null,
  governorateId: null,
  sort: 'relevance',
});

export function applySearchFilters(
  hits: readonly RankedHit[],
  filters: SearchFilters,
): readonly RankedHit[] {
  const filtered = hits.filter((hit) => {
    if (filters.types && filters.types.length > 0 && !filters.types.includes(hit.doc.type)) {
      return false;
    }
    if (filters.category && (hit.doc.category ?? null) !== filters.category) return false;
    if (filters.governorateId && (hit.doc.governorateId ?? null) !== filters.governorateId) {
      return false;
    }
    return true;
  });
  if (filters.sort === 'recent') {
    return Object.freeze(
      [...filtered].sort((a, b) => b.doc.updatedAt.localeCompare(a.doc.updatedAt)),
    );
  }
  return Object.freeze(filtered);
}

export function hasActiveSearchFilters(filters: SearchFilters): boolean {
  return (
    (filters.types !== null && filters.types.length > 0) ||
    filters.category !== null ||
    filters.governorateId !== null ||
    filters.sort !== 'relevance'
  );
}
