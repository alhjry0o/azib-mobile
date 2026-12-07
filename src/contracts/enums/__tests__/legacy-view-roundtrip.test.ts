// INTEGRATION test — depends on the app i18n bundle, so it STAYS IN MOBILE and
// is NOT copied to azib-contracts (AD03 copies the pure migration tests only).
// The contracts boundary checker excludes __tests__, so '@/i18n' is allowed here.
import { getLanguage, setLanguage, translate } from '@/i18n';
import { toApplicantView } from '../applicant-view';
import { LEGACY_APPLICATION_STATUSES, migrateLegacyApplicationState } from '../legacy-application';

describe('applicant-view round-trip preserves the visible wording', () => {
  afterEach(async () => {
    await setLanguage('ar');
  });

  it('renders the same Arabic label for all thirteen legacy values', async () => {
    await setLanguage('ar');
    expect(getLanguage()).toBe('ar');
    for (const legacy of LEGACY_APPLICATION_STATUSES) {
      const migrated = migrateLegacyApplicationState({ status: legacy });
      expect(migrated).not.toBeNull();
      if (!migrated) continue;
      const viewKey = toApplicantView(
        migrated.status,
        migrated.appeal,
        migrated.disbursement,
      );
      expect(translate(viewKey)).toBe(translate(`assistance:workflow.status.${legacy}`));
    }
  });

  it('renders the same English label for all thirteen legacy values', async () => {
    await setLanguage('en');
    for (const legacy of LEGACY_APPLICATION_STATUSES) {
      const migrated = migrateLegacyApplicationState({ status: legacy });
      if (!migrated) continue;
      const viewKey = toApplicantView(
        migrated.status,
        migrated.appeal,
        migrated.disbursement,
      );
      expect(translate(viewKey)).toBe(translate(`assistance:workflow.status.${legacy}`));
    }
  });
});
