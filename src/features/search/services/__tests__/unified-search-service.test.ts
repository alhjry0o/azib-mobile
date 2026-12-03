import { createMockPartnerRepository } from '@/repositories/mock/partner';
import { createMockOfferRepository } from '@/repositories/mock/offer';
import { createMockJobRepository } from '@/repositories/mock/job';
import { createMockWeddingRepository } from '@/repositories/mock/wedding';
import { createMockContentRepository } from '@/repositories/mock/content';
import { createMockSearchProvider } from '@/providers/mock/search';
import type { RepositoryContainer } from '@/repositories/container';
import { DEFAULT_SEARCH_FILTERS } from '../../state/filters';
import { FORBIDDEN_SEARCH_TYPES } from '../../state/allowlist';
import { searchAll, suggestFrom } from '../unified-search-service';

const translate = (key: string): string => key;

function repositories(): RepositoryContainer {
  return {
    partners: createMockPartnerRepository(),
    offers: createMockOfferRepository(),
    jobs: createMockJobRepository(),
    weddings: createMockWeddingRepository(),
    content: createMockContentRepository(),
  } as unknown as RepositoryContainer;
}

describe('unified search', () => {
  it('returns nothing for an empty query', async () => {
    const deps = { repositories: repositories(), provider: createMockSearchProvider() };
    const result = await searchAll(deps, '   ', DEFAULT_SEARCH_FILTERS, translate);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual([]);
  });

  it('indexes public projections only and never a forbidden type', async () => {
    const repos = repositories();
    await repos.partners.create({ displayName: 'Demo Partner', category: 'halls' });
    await repos.jobs.create({ titleKey: 'jobs:customJob', partnerId: 'p1' });
    const deps = { repositories: repos, provider: createMockSearchProvider() };
    const result = await searchAll(deps, 'Demo', DEFAULT_SEARCH_FILTERS, translate);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.length).toBe(1);
    expect(result.value[0]?.doc.type).toBe('partners');
    for (const hit of result.value) {
      expect(FORBIDDEN_SEARCH_TYPES as readonly string[]).not.toContain(hit.doc.type);
    }
    const serialized = JSON.stringify(result.value);
    expect(serialized).not.toContain('applicantId');
    expect(serialized).not.toContain('phone');
    expect(serialized).not.toContain('requestedAmount');
  });

  it('excludes non-open jobs and non-active offers', async () => {
    const repos = repositories();
    const job = await repos.jobs.create({ titleKey: 'jobs:demo', partnerId: 'p1' });
    if (job.ok) expect(job.value.status).toBe('draft');
    const offer = await repos.offers.create({
      partnerId: 'p1',
      titleKey: 'offers:demo',
      discountPercent: 10,
    });
    if (offer.ok) expect(offer.value.status).toBe('draft');
    const deps = { repositories: repos, provider: createMockSearchProvider() };
    const result = await searchAll(deps, 'demo', DEFAULT_SEARCH_FILTERS, translate);
    if (result.ok) {
      expect(result.value.some((hit) => hit.doc.type === 'jobs')).toBe(false);
      expect(result.value.some((hit) => hit.doc.type === 'offers')).toBe(false);
    }
  });

  it('filters by type and produces deduped suggestions', async () => {
    const repos = repositories();
    await repos.partners.create({ displayName: 'Nour Hall', category: 'halls' });
    const deps = { repositories: repos, provider: createMockSearchProvider() };
    const all = await searchAll(deps, 'Nour', DEFAULT_SEARCH_FILTERS, translate);
    if (!all.ok) throw new Error('setup failed');
    const filtered = await searchAll(
      deps,
      'Nour',
      { ...DEFAULT_SEARCH_FILTERS, types: ['articles'] },
      translate,
    );
    if (filtered.ok) expect(filtered.value).toEqual([]);
    expect(suggestFrom(all.value)).toEqual(['Nour Hall']);
    expect(suggestFrom([])).toEqual([]);
  });

  it('propagates a provider failure instead of inventing results', async () => {
    const deps = {
      repositories: repositories(),
      provider: createMockSearchProvider({ delayMs: 0, forceError: 'Network' }),
    };
    const result = await searchAll(deps, 'anything', DEFAULT_SEARCH_FILTERS, translate);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('Network');
  });
});
