import arCommon from '@/locales/ar/common.json';
import enCommon from '@/locales/en/common.json';
import { DOMAIN_EVENT_TYPES } from '@/core/events';
import { SEARCHABLE_TYPES, searchTypeLabelKey } from '@/features/search/state/allowlist';
import { NOTIFICATION_TYPES } from '../state/registry';
import { NOTIFICATION_CATEGORIES, categoryLabelKey } from '../state/preferences';
import { NOTIFICATION_PRIORITIES, priorityLabelKey } from '../state/priority';
import { bucketLabelKey } from '../state/grouping';
import { quietHoursLabelKey } from '../state/quiet-hours';

function hasKey(bundle: unknown, key: string): boolean {
  const path = key.startsWith('common:') ? key.slice('common:'.length) : key;
  let cursor: unknown = bundle;
  for (const segment of path.split('.')) {
    if (typeof cursor !== 'object' || cursor === null) return false;
    const record = cursor as Record<string, unknown>;
    if (!(segment in record)) return false;
    cursor = record[segment];
  }
  return typeof cursor === 'string' && cursor.length > 0;
}

const typeKeys: string[] = [];
for (const definition of NOTIFICATION_TYPES) {
  typeKeys.push(definition.titleKey, definition.bodyKey);
}

const screenKeys: readonly string[] = [
  'common:notifications.title',
  'common:notifications.subtitle',
  'common:notifications.empty',
  'common:notifications.emptyDescription',
  'common:notifications.errorTitle',
  'common:notifications.errorDescription',
  'common:notifications.notConnected',
  'common:notifications.notConnectedDescription',
  'common:notifications.unread',
  'common:notifications.unreadCount',
  'common:notifications.open',
  'common:notifications.markRead',
  'common:notifications.delete',
  'common:notifications.deleteConfirmTitle',
  'common:notifications.deleteConfirmDescription',
  'common:notifications.deleteConfirm',
  'common:notifications.preferences.title',
  'common:notifications.preferences.subtitle',
  'common:notifications.preferences.master',
  'common:notifications.preferences.channels',
  'common:notifications.preferences.inApp',
  'common:notifications.preferences.push',
  'common:notifications.preferences.pushStatus',
  'common:notifications.preferences.pushNotConnected',
  'common:notifications.preferences.pushRequirements',
  'common:notifications.preferences.quietEnabled',
  'common:notifications.preferences.quietFrom',
  'common:notifications.preferences.quietTo',
  'common:notifications.preferences.quietInvalid',
  'common:notifications.preferences.quietNote',
  'common:notifications.preferences.requestPermission',
  'common:notifications.preferences.permissionUnavailable',
  'common:notifications.errors.notOwner',
  'common:notifications.errors.notFound',
  'common:notifications.errors.noSession',
  'common:search.title',
  'common:search.subtitle',
  'common:search.placeholder',
  'common:search.open',
  'common:search.idle',
  'common:search.idleDescription',
  'common:search.empty',
  'common:search.emptyDescription',
  'common:search.errorTitle',
  'common:search.errorDescription',
  'common:search.notConnected',
  'common:search.notConnectedDescription',
  'common:search.history',
  'common:search.clearHistory',
  'common:search.suggestions',
  'common:search.clearFilters',
  'common:search.privacyNote',
  'common:search.sort.relevance',
  'common:search.sort.recent',
];

const categoryKeys = NOTIFICATION_CATEGORIES.map((c) => categoryLabelKey(c));
const priorityKeys = NOTIFICATION_PRIORITIES.map((p) => priorityLabelKey(p));
const groupKeys = (['today', 'yesterday', 'earlier'] as const).map((b) => bucketLabelKey(b));
const searchKeys = SEARCHABLE_TYPES.map((t) => searchTypeLabelKey(t));
const allKeys = [
  ...typeKeys,
  ...screenKeys,
  ...categoryKeys,
  ...priorityKeys,
  ...groupKeys,
  ...searchKeys,
  quietHoursLabelKey(),
];

describe('notifications + search i18n coverage (existence, not just format)', () => {
  it('resolves every registered notification template in both languages', () => {
    expect(NOTIFICATION_TYPES.length).toBe(DOMAIN_EVENT_TYPES.length);
    expect(typeKeys.filter((key) => !hasKey(arCommon, key))).toEqual([]);
    expect(typeKeys.filter((key) => !hasKey(enCommon, key))).toEqual([]);
  });

  it('resolves every screen, category, priority, group and search key', () => {
    expect(allKeys.filter((key) => !hasKey(arCommon, key))).toEqual([]);
    expect(allKeys.filter((key) => !hasKey(enCommon, key))).toEqual([]);
  });

  it('preserves the original common.json roots', () => {
    for (const root of [
      'common:appName',
      'common:phaseLabel',
      'common:buttons.ok',
      'common:states.loading',
      'common:language.label',
      'common:demo.badge',
      'common:shell.tabs.home',
      'common:shell.features.search.title',
      'common:shell.dev.title',
    ]) {
      expect(hasKey(arCommon, root)).toBe(true);
      expect(hasKey(enCommon, root)).toBe(true);
    }
    expect(typeof arCommon.counts).toBe('object');
    expect(typeof enCommon.counts).toBe('object');
  });

  it('keeps the Arabic dual form correct', () => {
    expect((arCommon.counts as Record<string, string>).items_two).toBe('عنصران'); // i18n-allow-arabic
  });

  it('states the push requirements and the search privacy boundary', () => {
    expect(String(enCommon.notifications.preferences.pushRequirements)).toContain('Expo Go');
    expect(String(enCommon.search.privacyNote)).toContain('personal data');
  });
});
