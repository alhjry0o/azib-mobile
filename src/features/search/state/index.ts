export type { NormalizedText } from './normalize-arabic';
export { matchesArabic, normalizeArabic, normalizeWithMap } from './normalize-arabic';
export type { SearchDocument, SearchableType } from './allowlist';
export {
  FORBIDDEN_DOCUMENT_FIELDS,
  FORBIDDEN_SEARCH_TYPES,
  SEARCHABLE_TYPES,
  assertSearchableType,
  isForbiddenSearchType,
  isSafeSearchDocument,
  isSearchableType,
  searchTypeLabelKey,
  selectSafeDocuments,
} from './allowlist';
export type { RankedHit } from './ranking';
export { DEFAULT_RESULT_LIMIT, rankDocuments } from './ranking';
export type { HighlightSegment } from './highlight';
export { highlightSegments } from './highlight';
export type { SearchFilters, SearchSort } from './filters';
export {
  DEFAULT_SEARCH_FILTERS,
  applySearchFilters,
  hasActiveSearchFilters,
} from './filters';
