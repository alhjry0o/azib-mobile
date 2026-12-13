// Feature-facing entry point (ADR-0114). M2b.2: the implementation is vendored
// from azib-contracts; every existing import and test keeps working unchanged.
export type { NormalizedText } from '@/contracts-vendor/search/normalize-arabic';
export {
  matchesArabic,
  normalizeArabic,
  normalizeWithMap,
} from '@/contracts-vendor/search/normalize-arabic';
