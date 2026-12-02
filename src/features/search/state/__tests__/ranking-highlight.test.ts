import type { SearchDocument } from '../allowlist';
import { DEFAULT_SEARCH_FILTERS, applySearchFilters, hasActiveSearchFilters } from '../filters';
import { highlightSegments } from '../highlight';
import { rankDocuments } from '../ranking';

function doc(patch: Partial<SearchDocument> = {}): SearchDocument {
  return {
    type: 'partners',
    id: 'p1',
    title: 'قاعة النور', // i18n-allow-arabic
    category: 'halls',
    governorateId: 'sanaa',
    route: '/partners/p1',
    dataOrigin: 'demo',
    updatedAt: '2026-06-01T00:00:00.000Z',
    ...patch,
  };
}

describe('ranking', () => {
  const rows = [
    doc({ id: 'exact', title: 'نور' }), // i18n-allow-arabic
    doc({ id: 'prefix', title: 'نور للحفلات' }), // i18n-allow-arabic
    doc({ id: 'contains', title: 'قاعة النور' }), // i18n-allow-arabic
    doc({ id: 'subtitle', title: 'مكان آخر', subtitle: 'قاعة النور' }), // i18n-allow-arabic
    doc({ id: 'miss', title: 'سوق خير' }), // i18n-allow-arabic
  ];

  it('orders exact > prefix > contains > subtitle and drops misses', () => {
    const hits = rankDocuments(rows, 'النور'); // i18n-allow-arabic
    expect(hits.map((h) => h.doc.id)).toEqual(['exact', 'prefix', 'contains', 'subtitle']);
  });

  it('matches across hamza and ta-marbuta variants', () => {
    const hits = rankDocuments([doc({ title: 'مؤسسة الأمل' })], 'موسسه'); // i18n-allow-arabic
    expect(hits.length).toBe(1);
  });

  it('returns nothing for an empty query and respects the limit', () => {
    expect(rankDocuments(rows, '   ')).toEqual([]);
    expect(rankDocuments(rows, 'نور', 2).length).toBe(2); // i18n-allow-arabic
    expect(DEFAULT_SEARCH_FILTERS.sort).toBe('relevance');
  });

  it('breaks ties by recency then id', () => {
    const tied = [
      doc({ id: 'b', title: 'نور', updatedAt: '2026-06-01T00:00:00.000Z' }), // i18n-allow-arabic
      doc({ id: 'a', title: 'نور', updatedAt: '2026-06-02T00:00:00.000Z' }), // i18n-allow-arabic
    ];
    expect(rankDocuments(tied, 'نور').map((h) => h.doc.id)).toEqual(['a', 'b']); // i18n-allow-arabic
  });
});

describe('filters', () => {
  const hits = rankDocuments(
    [
      doc({ id: 'p1', title: 'نور', category: 'halls', governorateId: 'sanaa' }), // i18n-allow-arabic
      doc({ id: 'p2', title: 'نور', type: 'offers', category: 'gold', governorateId: 'aden' }), // i18n-allow-arabic
    ],
    'نور', // i18n-allow-arabic
  );

  it('filters by type, category and region', () => {
    expect(
      applySearchFilters(hits, { ...DEFAULT_SEARCH_FILTERS, types: ['offers'] }).map(
        (h) => h.doc.id,
      ),
    ).toEqual(['p2']);
    expect(
      applySearchFilters(hits, { ...DEFAULT_SEARCH_FILTERS, category: 'halls' }).map(
        (h) => h.doc.id,
      ),
    ).toEqual(['p1']);
    expect(
      applySearchFilters(hits, { ...DEFAULT_SEARCH_FILTERS, governorateId: 'aden' }).map(
        (h) => h.doc.id,
      ),
    ).toEqual(['p2']);
  });

  it('reports active filters and supports recent sorting', () => {
    expect(hasActiveSearchFilters(DEFAULT_SEARCH_FILTERS)).toBe(false);
    expect(hasActiveSearchFilters({ ...DEFAULT_SEARCH_FILTERS, sort: 'recent' })).toBe(true);
    expect(applySearchFilters(hits, { ...DEFAULT_SEARCH_FILTERS, sort: 'recent' }).length).toBe(2);
  });
});

describe('highlighting', () => {
  it('slices the original text and preserves diacritics', () => {
    const original = 'قاعة النور الكبرى'; // i18n-allow-arabic
    const segments = highlightSegments(original, 'النور'); // i18n-allow-arabic
    expect(segments.map((s) => s.text).join('')).toBe(original);
    expect(segments.some((s) => s.match && s.text === 'النور')).toBe(true); // i18n-allow-arabic
  });

  it('matches a normalised query inside a decorated original', () => {
    const original = 'مُحَمَّد للحفلات'; // i18n-allow-arabic
    const segments = highlightSegments(original, 'محمد'); // i18n-allow-arabic
    expect(segments.map((s) => s.text).join('')).toBe(original);
    expect(segments.some((s) => s.match)).toBe(true);
  });

  it('returns a single non-matching segment for empty query or no match', () => {
    expect(highlightSegments('نور', '')).toEqual([{ text: 'نور', match: false }]); // i18n-allow-arabic
    expect(highlightSegments('نور', 'سوق')).toEqual([ // i18n-allow-arabic
      { text: 'نور', match: false }, // i18n-allow-arabic
    ]);
    expect(highlightSegments('', 'نور')).toEqual([{ text: '', match: false }]); // i18n-allow-arabic
  });
});
