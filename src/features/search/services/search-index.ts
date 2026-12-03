// Builds the PUBLIC-PROJECTION search index. Raw entities never enter it.
// Seven allowlisted types only; souk-items is deliberately NOT included.
import { ROUTES } from '@/constants/routes';
import { CHARTER_CLAUSES, MARRIAGE_FACILITATION_KEY } from '@/features/initiatives/state/charter';
import type { RepositoryContainer } from '@/repositories/container';
import type { SearchDocument } from '../state/allowlist';
import { selectSafeDocuments } from '../state/allowlist';

export type Translate = (key: string, params?: Readonly<Record<string, string>>) => string;

/** Static service entries: keys and internal routes only. */
const SERVICE_ENTRIES: readonly { readonly id: string; readonly titleKey: string; readonly route: string }[] =
  Object.freeze([
    Object.freeze({ id: 'assistance', titleKey: 'common:shell.features.assistance.title', route: ROUTES.assistance.root }),
    Object.freeze({ id: 'souk', titleKey: 'common:shell.features.souk.title', route: ROUTES.souk.root }),
    Object.freeze({ id: 'jobs', titleKey: 'common:shell.features.jobs.title', route: ROUTES.jobs.root }),
    Object.freeze({ id: 'volunteers', titleKey: 'common:shell.features.volunteers.title', route: ROUTES.volunteers.root }),
    Object.freeze({ id: 'learn', titleKey: 'common:shell.features.learn.title', route: ROUTES.learn.root }),
    Object.freeze({ id: 'calculator', titleKey: 'common:shell.features.calculator.title', route: ROUTES.tools.calculator }),
    Object.freeze({ id: 'guide', titleKey: 'common:shell.features.guide.title', route: ROUTES.tools.guide }),
  ] as const);

function optionalText(source: unknown, field: string): string | null {
  const value = (source as Record<string, unknown>)[field];
  return typeof value === 'string' && value.length > 0 ? value : null;
}

export async function buildSearchIndex(
  repositories: RepositoryContainer,
  translate: Translate,
): Promise<readonly SearchDocument[]> {
  const candidates: unknown[] = [];

  const partners = await repositories.partners.list({ limit: 200 });
  if (partners.ok) {
    for (const partner of partners.value.items) {
      candidates.push({
        type: 'partners',
        id: partner.id,
        title: partner.displayName,
        subtitle: null,
        category: partner.category,
        governorateId: optionalText(partner, 'governorateId'),
        route: ROUTES.partners.profile(partner.id),
        dataOrigin: partner.dataOrigin,
        updatedAt: partner.updatedAt,
      });
    }
  }

  const offers = await repositories.offers.list({ limit: 200 });
  if (offers.ok) {
    for (const offer of offers.value.items) {
      if (offer.status !== 'active') continue;
      candidates.push({
        type: 'offers',
        id: offer.id,
        title: translate(offer.titleKey),
        titleKey: offer.titleKey,
        subtitle: null,
        category: optionalText(offer, 'category'),
        governorateId: optionalText(offer, 'governorateId'),
        route: ROUTES.partners.offer(offer.id),
        dataOrigin: offer.dataOrigin,
        updatedAt: offer.updatedAt,
      });
    }
  }

  const jobs = await repositories.jobs.list({ limit: 200 });
  if (jobs.ok) {
    for (const job of jobs.value.items) {
      if (job.status !== 'open') continue;
      candidates.push({
        type: 'jobs',
        id: job.id,
        title: optionalText(job, 'title') ?? translate(job.titleKey),
        titleKey: job.titleKey,
        subtitle: null,
        category: optionalText(job, 'category'),
        governorateId: optionalText(job, 'governorateId'),
        route: ROUTES.jobs.detail(job.id),
        dataOrigin: job.dataOrigin,
        updatedAt: job.updatedAt,
      });
    }
  }

  const weddings = await repositories.weddings.list({ limit: 200 });
  if (weddings.ok) {
    for (const wedding of weddings.value.items) {
      candidates.push({
        type: 'wedding-groups',
        id: wedding.id,
        title: translate(wedding.titleKey),
        titleKey: wedding.titleKey,
        subtitle: null,
        category: null,
        governorateId: optionalText(wedding, 'governorateId'),
        route: ROUTES.weddings.detail(wedding.id),
        dataOrigin: wedding.dataOrigin,
        updatedAt: wedding.updatedAt,
      });
    }
  }

  const articles = await repositories.content.list({ limit: 200 });
  if (articles.ok) {
    for (const article of articles.value.items) {
      candidates.push({
        type: 'articles',
        id: article.id,
        title: translate(article.titleKey),
        titleKey: article.titleKey,
        subtitle: article.summaryKey ? translate(article.summaryKey) : null,
        category: optionalText(article, 'category'),
        governorateId: null,
        route: ROUTES.learn.article(article.slug),
        dataOrigin: article.dataOrigin,
        updatedAt: article.updatedAt,
      });
    }
  }

  candidates.push({
    type: 'initiatives',
    id: MARRIAGE_FACILITATION_KEY,
    title: translate('learn:charter.title'),
    titleKey: 'learn:charter.title',
    subtitle: translate('learn:charter.subtitle'),
    category: null,
    governorateId: null,
    route: ROUTES.initiatives.root,
    dataOrigin: 'demo',
    updatedAt: new Date(0).toISOString(),
  });

  for (const entry of SERVICE_ENTRIES) {
    candidates.push({
      type: 'services',
      id: entry.id,
      title: translate(entry.titleKey),
      titleKey: entry.titleKey,
      subtitle: null,
      category: null,
      governorateId: null,
      route: entry.route,
      dataOrigin: 'demo',
      updatedAt: new Date(0).toISOString(),
    });
  }

  // Fail-closed: anything unsafe is dropped, never thrown.
  return selectSafeDocuments(candidates);
}

export function charterClauseKeys(): readonly string[] {
  return CHARTER_CLAUSES;
}
