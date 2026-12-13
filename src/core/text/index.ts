// M2b.2: the normalisation shim is gone; this barrel points at the vendor.
export type { NormalizedText } from '@/contracts-vendor/search/normalize-arabic';
export {
  matchesArabic,
  normalizeArabic,
  normalizeWithMap,
} from '@/contracts-vendor/search/normalize-arabic';
