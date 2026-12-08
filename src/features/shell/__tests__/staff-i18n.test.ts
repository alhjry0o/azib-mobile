import { getLanguage, setLanguage, translate } from '@/i18n';

const KEYS: readonly string[] = [
  'staff:title',
  'staff:notConnectedYet',
  'staff:deferred.title',
  'staff:deferred.body',
  'staff:deferred.adminNote',
  'staff:deferred.noQueues',
];

describe('staff i18n keys', () => {
  afterEach(async () => {
    await setLanguage('ar');
  });

  it('resolves every key in Arabic', async () => {
    await setLanguage('ar');
    expect(getLanguage()).toBe('ar');
    for (const key of KEYS) expect(translate(key)).not.toBe(key);
  });

  it('resolves every key in English', async () => {
    await setLanguage('en');
    for (const key of KEYS) expect(translate(key)).not.toBe(key);
  });

  it('names AZIB Admin in both languages', async () => {
    await setLanguage('ar');
    expect(translate('staff:deferred.adminNote')).toContain('AZIB Admin');
    await setLanguage('en');
    expect(translate('staff:deferred.adminNote')).toContain('AZIB Admin');
  });
});
