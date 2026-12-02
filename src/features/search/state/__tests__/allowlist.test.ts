import {
  FORBIDDEN_DOCUMENT_FIELDS,
  FORBIDDEN_SEARCH_TYPES,
  SEARCHABLE_TYPES,
  assertSearchableType,
  isForbiddenSearchType,
  isSafeSearchDocument,
  isSearchableType,
  selectSafeDocuments,
  type SearchDocument,
} from '../allowlist';

function doc(patch: Partial<SearchDocument> = {}): SearchDocument {
  return {
    type: 'partners',
    id: 'p1',
    title: 'Demo Partner',
    category: 'halls',
    governorateId: 'sanaa',
    route: '/partners/p1',
    dataOrigin: 'demo',
    updatedAt: '2026-06-01T00:00:00.000Z',
    ...patch,
  };
}

describe('search allowlist', () => {
  it('allows exactly seven result types', () => {
    expect(SEARCHABLE_TYPES.length).toBe(7);
    expect([...SEARCHABLE_TYPES]).toEqual([
      'partners',
      'offers',
      'jobs',
      'wedding-groups',
      'services',
      'articles',
      'initiatives',
    ]);
    expect(isSearchableType('souk-items')).toBe(false);
  });

  it('forbids every sensitive type explicitly', () => {
    expect(FORBIDDEN_SEARCH_TYPES.length).toBe(11);
    for (const type of FORBIDDEN_SEARCH_TYPES) {
      expect(isSearchableType(type)).toBe(false);
      expect(isForbiddenSearchType(type)).toBe(true);
      const result = assertSearchableType(type);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error.meta.code).toBe('SEARCH_TYPE_NOT_ALLOWED');
    }
  });

  it('accepts an allowed type', () => {
    const result = assertSearchableType('articles');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe('articles');
  });
});

describe('document safety guard', () => {
  it('accepts a public projection', () => {
    expect(isSafeSearchDocument(doc())).toBe(true);
  });

  it('rejects any document carrying a forbidden field', () => {
    for (const field of FORBIDDEN_DOCUMENT_FIELDS) {
      const unsafe = { ...doc(), [field]: 'leak' };
      expect(isSafeSearchDocument(unsafe)).toBe(false);
    }
  });

  it('rejects forbidden types, external routes and malformed shapes', () => {
    expect(isSafeSearchDocument({ ...doc(), type: 'applications' })).toBe(false);
    expect(isSafeSearchDocument({ ...doc(), route: 'https://evil.test' })).toBe(false);
    expect(isSafeSearchDocument({ ...doc(), id: '' })).toBe(false);
    expect(isSafeSearchDocument({ ...doc(), title: '' })).toBe(false);
    expect(isSafeSearchDocument({ ...doc(), dataOrigin: 'other' })).toBe(false);
    expect(isSafeSearchDocument(null)).toBe(false);
    expect(isSafeSearchDocument('nope')).toBe(false);
  });

  it('drops unsafe documents instead of throwing', () => {
    const rows = [doc(), { ...doc(), id: 'p2', phone: '+967771234567' }, null];
    const safe = selectSafeDocuments(rows);
    expect(safe.length).toBe(1);
    expect(JSON.stringify(safe)).not.toContain('+967');
  });
});
