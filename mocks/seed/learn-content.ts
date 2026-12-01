// Standalone demo articles (NOT part of SeedBundle — that bundle is fixed at
// 15 collections by seed.test.ts). Everything here is fabricated demo content.
// It is NOT religious or legal guidance: real content requires the human
// review gate (PRODUCT_POLICIES #17) before any real publication.
import type { ContentRecord } from '@/repositories/contracts';

const AT = '2026-01-01T00:00:00.000Z';

export const seedArticles: readonly ContentRecord[] = Object.freeze([
  Object.freeze({
    id: 'seed-article-1',
    slug: 'shared-budget-basics',
    titleKey: 'learn:articles.budget.title',
    bodyKey: 'learn:articles.budget.body',
    bodyMarkdownKey: 'learn:articles.budget.markdown',
    summaryKey: 'learn:articles.budget.summary',
    category: 'budget_management',
    readingMinutes: 3,
    videoUrl: null,
    reviewerName: 'فريق المحتوى التجريبي',
    reviewedAt: AT,
    sourceKeys: Object.freeze(['learn:articles.budget.source']),
    createdAt: AT,
    updatedAt: AT,
    dataOrigin: 'demo' as const,
  }),
  Object.freeze({
    id: 'seed-article-2',
    slug: 'respectful-disagreements',
    titleKey: 'learn:articles.disputes.title',
    bodyKey: 'learn:articles.disputes.body',
    bodyMarkdownKey: 'learn:articles.disputes.markdown',
    summaryKey: 'learn:articles.disputes.summary',
    category: 'disputes',
    readingMinutes: 4,
    videoUrl: 'https://www.youtube.com/watch?v=demo-placeholder',
    reviewerName: 'فريق المحتوى التجريبي',
    reviewedAt: AT,
    sourceKeys: Object.freeze(['learn:articles.disputes.source']),
    createdAt: AT,
    updatedAt: AT,
    dataOrigin: 'demo' as const,
  }),
  Object.freeze({
    id: 'seed-article-3',
    slug: 'home-setup-priorities',
    titleKey: 'learn:articles.home.title',
    bodyKey: 'learn:articles.home.body',
    bodyMarkdownKey: 'learn:articles.home.markdown',
    summaryKey: 'learn:articles.home.summary',
    category: 'home_setup',
    readingMinutes: 2,
    videoUrl: null,
    reviewerName: 'فريق المحتوى التجريبي',
    reviewedAt: AT,
    sourceKeys: Object.freeze(['learn:articles.home.source']),
    createdAt: AT,
    updatedAt: AT,
    dataOrigin: 'demo' as const,
  }),
] as const);
