// The implementation moved to core/text so the provider layer can reuse it
// without importing features. This module stays as the feature-facing entry
// point: every existing import and test keeps working unchanged.
export type { NormalizedText } from '@/core/text/normalize-arabic';
export {
  matchesArabic,
  normalizeArabic,
  normalizeWithMap,
} from '@/core/text/normalize-arabic';
