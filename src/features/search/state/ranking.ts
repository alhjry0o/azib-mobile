import { normalizeArabic } from './normalize-arabic';
import type { SearchDocument } from './allowlist';

export interface RankedHit {
  readonly doc: SearchDocument;
  readonly score: number;
}

export const DEFAULT_RESULT_LIMIT = 20;

const EXACT = 100;
const PREFIX = 60;
const CONTAINS = 30;
const SUBTITLE = 10;

function scoreOf(doc: SearchDocument, needle: string): number {
  const title = normalizeArabic(doc.title);
  if (title === needle) return EXACT;
  if (title.startsWith(needle)) return PREFIX;
  if (title.includes(needle)) return CONTAINS;
  const subtitle = normalizeArabic(doc.subtitle ?? '');
  if (subtitle.length > 0 && subtitle.includes(needle)) return SUBTITLE;
  return 0;
}

/**
 * Deterministic ranking: score desc, then recency desc, then id asc.
 * An empty query returns nothing (no accidental full index dump).
 */
export function rankDocuments(
  docs: readonly SearchDocument[],
  query: string,
  limit: number = DEFAULT_RESULT_LIMIT,
): readonly RankedHit[] {
  const needle = normalizeArabic(query);
  if (needle.length === 0) return [];
  const hits: RankedHit[] = [];
  for (const doc of docs) {
    const score = scoreOf(doc, needle);
    if (score > 0) hits.push(Object.freeze({ doc, score }));
  }
  const sorted = hits.sort((a, b) => {
    if (a.score !== b.score) return b.score - a.score;
    const recency = b.doc.updatedAt.localeCompare(a.doc.updatedAt);
    if (recency !== 0) return recency;
    return a.doc.id.localeCompare(b.doc.id);
  });
  const capped = limit > 0 ? sorted.slice(0, limit) : sorted;
  return Object.freeze(capped);
}
