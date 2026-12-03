// Provider filters candidates (Arabic-aware); this service owns ranking,
// filters and highlighting by delegating to the proven pure modules.
import type { Result } from '@/core/result';
import type { SearchProvider } from '@/providers/contracts/search';
import type { RepositoryContainer } from '@/repositories/container';
import { applySearchFilters, type SearchFilters } from '../state/filters';
import { rankDocuments, type RankedHit } from '../state/ranking';
import { buildSearchIndex, type Translate } from './search-index';

export interface UnifiedSearchDeps {
  readonly repositories: RepositoryContainer;
  readonly provider: SearchProvider;
}

export async function searchAll(
  deps: UnifiedSearchDeps,
  text: string,
  filters: SearchFilters,
  translate: Translate,
): Promise<Result<readonly RankedHit[]>> {
  if (text.trim().length === 0) return { ok: true, value: [] };
  const index = await buildSearchIndex(deps.repositories, translate);
  const candidates = await deps.provider.queryDocuments(index, { text, limit: 200 });
  if (!candidates.ok) return candidates;
  const ranked = rankDocuments(
    candidates.value.map((hit) => hit.item),
    text,
  );
  return { ok: true, value: applySearchFilters(ranked, filters) };
}

/** Suggestions are titles of the strongest current matches. No PII. */
export function suggestFrom(
  hits: readonly RankedHit[],
  limit: number = 5,
): readonly string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const hit of hits) {
    if (seen.has(hit.doc.title)) continue;
    seen.add(hit.doc.title);
    out.push(hit.doc.title);
    if (out.length >= limit) break;
  }
  return Object.freeze(out);
}
