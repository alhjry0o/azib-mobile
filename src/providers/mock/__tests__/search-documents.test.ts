import { createMockSearchProvider } from '../search';
import { createNotConnectedSearchProvider } from '@/providers/not-connected';

const docs = [
  { id: 'p1', title: 'مؤسسة الأمل', subtitle: null }, // i18n-allow-arabic
  { id: 'p2', title: 'قاعة النور', subtitle: 'حفلات' }, // i18n-allow-arabic
  { id: 'p3', title: 'سوق الخير', subtitle: null }, // i18n-allow-arabic
];

describe('SearchProvider.queryDocuments', () => {
  it('matches across hamza and ta-marbuta variants', async () => {
    const provider = createMockSearchProvider();
    const result = await provider.queryDocuments(docs, { text: 'موسسه' }); // i18n-allow-arabic
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.map((hit) => hit.id)).toEqual(['p1']);
  });

  it('matches the subtitle and ignores diacritics', async () => {
    const provider = createMockSearchProvider();
    const bySubtitle = await provider.queryDocuments(docs, { text: 'حفلات' }); // i18n-allow-arabic
    if (bySubtitle.ok) expect(bySubtitle.value.map((h) => h.id)).toEqual(['p2']);
    const decorated = await provider.queryDocuments(docs, { text: 'النُّور' }); // i18n-allow-arabic
    if (decorated.ok) expect(decorated.value.map((h) => h.id)).toEqual(['p2']);
  });

  it('returns nothing for an empty query and respects the limit', async () => {
    const provider = createMockSearchProvider();
    const empty = await provider.queryDocuments(docs, { text: '   ' });
    if (empty.ok) expect(empty.value).toEqual([]);
    const limited = await provider.queryDocuments(docs, { text: 'ا', limit: 1 }); // i18n-allow-arabic
    if (limited.ok) expect(limited.value.length).toBe(1);
  });

  it('keeps the legacy query behaviour untouched', async () => {
    const provider = createMockSearchProvider(undefined, [
      { id: '1', score: 1, item: { name: 'wedding partner' } },
      { id: '2', score: 1, item: { name: 'souk' } },
    ]);
    const result = await provider.query<{ name: string }>({ text: 'wedding' });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.length).toBe(1);
  });

  it('declares the capability in mock and not-connected alike', async () => {
    const mock = createMockSearchProvider();
    const stub = createNotConnectedSearchProvider();
    expect([...mock.capabilities].sort()).toEqual([...stub.capabilities].sort());
    for (const capability of mock.capabilities) {
      expect(typeof (mock as unknown as Record<string, unknown>)[capability]).toBe('function');
      expect(typeof (stub as unknown as Record<string, unknown>)[capability]).toBe('function');
    }
    const denied = await stub.queryDocuments(docs, { text: 'نور' }); // i18n-allow-arabic
    expect(denied.ok).toBe(false);
    if (!denied.ok) expect(denied.error.kind).toBe('NotConnected');
  });

  it('propagates a forced provider error', async () => {
    const provider = createMockSearchProvider({ delayMs: 0, forceError: 'Network' });
    const result = await provider.queryDocuments(docs, { text: 'نور' }); // i18n-allow-arabic
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('Network');
  });
});
