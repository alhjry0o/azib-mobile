import arLearn from '@/locales/ar/learn.json';
import enLearn from '@/locales/en/learn.json';
import { seedArticles } from '../../../../mocks/seed/learn-content';
import { CHARTER_CLAUSES, clauseLabelKey } from '@/features/initiatives/state/charter';
import { PLATFORM_METRICS } from '@/features/impact/state/metrics-registry';
import { LEARN_CATEGORIES, learnCategoryLabelKey } from '../state/categories';

function hasKey(bundle: unknown, key: string): boolean {
  const path = key.startsWith('learn:') ? key.slice('learn:'.length) : key;
  let cursor: unknown = bundle;
  for (const segment of path.split('.')) {
    if (typeof cursor !== 'object' || cursor === null) return false;
    const record = cursor as Record<string, unknown>;
    if (!(segment in record)) return false;
    cursor = record[segment];
  }
  return typeof cursor === 'string' && cursor.length > 0;
}

const articleKeys: string[] = [];
for (const article of seedArticles) {
  articleKeys.push(article.titleKey, article.bodyKey);
  if (article.bodyMarkdownKey) articleKeys.push(article.bodyMarkdownKey);
  if (article.summaryKey) articleKeys.push(article.summaryKey);
  for (const key of article.sourceKeys ?? []) articleKeys.push(key);
}

const metricKeys: string[] = [];
for (const metric of PLATFORM_METRICS) {
  metricKeys.push(metric.definitionKey, metric.sourceKey);
  if (metric.unavailableReasonKey) metricKeys.push(metric.unavailableReasonKey);
}

const screenKeys: readonly string[] = [
  'learn:title',
  'learn:notConnectedYet',
  'learn:notice.demo',
  'learn:notice.notGuidance',
  'learn:list.title',
  'learn:list.subtitle',
  'learn:list.all',
  'learn:list.searchPlaceholder',
  'learn:list.readingMinutes',
  'learn:list.open',
  'learn:list.empty',
  'learn:list.emptyDescription',
  'learn:list.errorTitle',
  'learn:list.errorDescription',
  'learn:list.notConnected',
  'learn:list.notConnectedDescription',
  'learn:article.title',
  'learn:article.approval',
  'learn:article.reviewer',
  'learn:article.unknownReviewer',
  'learn:article.reviewedAt',
  'learn:article.sources',
  'learn:article.noSources',
  'learn:article.readingMinutes',
  'learn:article.save',
  'learn:article.unsave',
  'learn:article.saveNote',
  'learn:article.linksNote',
  'learn:article.emptyBody',
  'learn:article.notFound',
  'learn:article.notFoundDescription',
  'learn:article.errorTitle',
  'learn:article.errorDescription',
  'learn:video.title',
  'learn:video.note',
  'learn:video.open',
  'learn:video.confirmTitle',
  'learn:video.confirmDescription',
  'learn:video.confirm',
  'learn:video.blocked',
  'learn:video.failed',
  'learn:saved.title',
  'learn:saved.subtitle',
  'learn:saved.empty',
  'learn:saved.emptyDescription',
  'learn:saved.privateNote',
  'learn:saved.errorTitle',
  'learn:saved.errorDescription',
  'learn:errors.articleNotFound',
  'learn:errors.noSession',
  'learn:errors.invalidSave',
  'learn:errors.videoBlocked',
  'learn:errors.videoFailed',
  'learn:impact.demoNotice',
  'learn:impact.realNotice',
  'learn:impact.backendNoDemo',
  'learn:impact.unavailable.generic',
  'learn:charter.title',
  'learn:charter.subtitle',
  'learn:charter.intro',
  'learn:charter.clausesTitle',
  'learn:charter.commit',
  'learn:charter.committed',
  'learn:charter.withdraw',
  'learn:charter.withdrawConfirmTitle',
  'learn:charter.withdrawConfirmDescription',
  'learn:charter.withdrawConfirm',
  'learn:charter.withdrawn',
  'learn:charter.total',
  'learn:charter.totalSuppressed',
  'learn:charter.namesTitle',
  'learn:charter.namesNote',
  'learn:charter.namesEmpty',
  'learn:charter.nameConsent',
  'learn:charter.nameConsentNote',
  'learn:charter.noScoring',
  'learn:charter.actionFailed',
  'learn:charter.errorTitle',
  'learn:charter.errorDescription',
  'learn:charter.notConnected',
  'learn:charter.notConnectedDescription',
  'learn:impact.screen.title',
  'learn:impact.screen.subtitle',
  'learn:impact.screen.bucketDemo',
  'learn:impact.screen.bucketReal',
  'learn:impact.screen.period',
  'learn:impact.screen.from',
  'learn:impact.screen.to',
  'learn:impact.screen.clear',
  'learn:impact.screen.periodInvalid',
  'learn:impact.screen.evaluatedAt',
  'learn:impact.screen.suppressed',
  'learn:impact.screen.chartTitle',
  'learn:impact.screen.noData',
  'learn:impact.screen.financialTitle',
  'learn:impact.screen.errorTitle',
  'learn:impact.screen.errorDescription',
  'learn:impact.screen.notConnected',
  'learn:impact.screen.notConnectedDescription',
  'learn:impact.stories.title',
  'learn:impact.stories.subtitle',
  'learn:impact.stories.consentNote',
  'learn:impact.stories.empty',
  'learn:impact.stories.emptyDescription',
  'learn:impact.stories.errorTitle',
  'learn:impact.stories.errorDescription',
];

const categoryKeys = LEARN_CATEGORIES.map((c) => learnCategoryLabelKey(c));
const clauseKeys = CHARTER_CLAUSES.map((c) => clauseLabelKey(c));
const allKeys = [...articleKeys, ...metricKeys, ...screenKeys, ...categoryKeys, ...clauseKeys];

describe('learn i18n coverage (existence, not just format)', () => {
  it('resolves every seeded article key in both languages', () => {
    expect(articleKeys.length).toBeGreaterThan(10);
    expect(articleKeys.filter((key) => !hasKey(arLearn, key))).toEqual([]);
    expect(articleKeys.filter((key) => !hasKey(enLearn, key))).toEqual([]);
  });

  it('resolves every metric definition, source and reason', () => {
    expect(metricKeys.filter((key) => !hasKey(arLearn, key))).toEqual([]);
    expect(metricKeys.filter((key) => !hasKey(enLearn, key))).toEqual([]);
  });

  it('resolves every screen, category and charter clause key', () => {
    expect(allKeys.filter((key) => !hasKey(arLearn, key))).toEqual([]);
    expect(allKeys.filter((key) => !hasKey(enLearn, key))).toEqual([]);
  });

  it('keeps the original stub keys intact', () => {
    expect(hasKey(arLearn, 'learn:title')).toBe(true);
    expect(hasKey(arLearn, 'learn:notConnectedYet')).toBe(true);
    expect(hasKey(enLearn, 'learn:title')).toBe(true);
    expect(hasKey(enLearn, 'learn:notConnectedYet')).toBe(true);
  });

  it('states the demo label and the not-guidance disclaimer in both languages', () => {
    expect(String(arLearn.notice.notGuidance).length).toBeGreaterThan(20);
    expect(String(enLearn.notice.notGuidance)).toContain('not religious or legal guidance');
  });

  it('states the charter no-scoring rule and the stories consent rule', () => {
    expect(String(enLearn.charter.noScoring)).toContain('never scores');
    expect(String(enLearn.impact.stories.consentNote)).toContain('withdrawable');
  });
});
