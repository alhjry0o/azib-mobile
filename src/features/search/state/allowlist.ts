// Result-type allowlist (HRD P16 §4/§9). Financial requests, documents and
// personal data are NEVER searchable. Indexing uses a PUBLIC PROJECTION.
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';

export const SEARCHABLE_TYPES = [
  'partners',
  'offers',
  'jobs',
  'wedding-groups',
  'services',
  'articles',
  'initiatives',
] as const;
export type SearchableType = (typeof SEARCHABLE_TYPES)[number];

export const FORBIDDEN_SEARCH_TYPES = [
  'applications',
  'documents',
  'profiles',
  'donations',
  'disbursements',
  'souk-requests',
  'chat',
  'reports',
  'budget-plans',
  'checklists',
  'commitments',
] as const;

/** Fields that must never appear on an indexed document. */
export const FORBIDDEN_DOCUMENT_FIELDS = [
  'applicantId',
  'userId',
  'donorId',
  'ownerId',
  'phone',
  'email',
  'amount',
  'requestedAmount',
  'notes',
  'reviewerNote',
  'cvFileId',
  'documentId',
  'identityFingerprint',
  'memberIds',
  'rating',
  'ratingNote',
] as const;

export interface SearchDocument {
  readonly type: SearchableType;
  readonly id: string;
  /** Public display text (business name, job title) or a resolved i18n label. */
  readonly title: string;
  readonly titleKey?: string | null;
  readonly subtitle?: string | null;
  readonly category?: string | null;
  readonly governorateId?: string | null;
  /** Internal allowlisted path. */
  readonly route: string;
  readonly dataOrigin: 'demo' | 'real';
  readonly updatedAt: string;
}

export function isSearchableType(value: string): value is SearchableType {
  return (SEARCHABLE_TYPES as readonly string[]).includes(value);
}

export function isForbiddenSearchType(value: string): boolean {
  return (FORBIDDEN_SEARCH_TYPES as readonly string[]).includes(value);
}

export function assertSearchableType(value: string): Result<SearchableType> {
  if (isSearchableType(value)) return ok(value);
  return { ok: false, error: AppError.forbidden({ code: 'SEARCH_TYPE_NOT_ALLOWED' }) };
}

/** Fail-closed: any forbidden field, unknown type or non-internal route rejects. */
export function isSafeSearchDocument(value: unknown): value is SearchDocument {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  for (const field of FORBIDDEN_DOCUMENT_FIELDS) {
    if (field in record) return false;
  }
  if (typeof record.type !== 'string' || !isSearchableType(record.type)) return false;
  if (typeof record.id !== 'string' || record.id.length === 0) return false;
  if (typeof record.title !== 'string' || record.title.length === 0) return false;
  if (typeof record.route !== 'string' || !record.route.startsWith('/')) return false;
  if (record.dataOrigin !== 'demo' && record.dataOrigin !== 'real') return false;
  if (typeof record.updatedAt !== 'string') return false;
  return true;
}

/** Drops every unsafe document instead of throwing — search must stay usable. */
export function selectSafeDocuments(values: readonly unknown[]): readonly SearchDocument[] {
  return values.filter(isSafeSearchDocument);
}

export function searchTypeLabelKey(type: SearchableType): string {
  return `common:search.types.${type}`;
}
