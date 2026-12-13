// RELOCATED integration test (was src/contracts/enums/__tests__/legacy-view-roundtrip.test.ts).
// Depends on the app i18n bundle, so it lives in the feature and reads the vendor.
import { getLanguage, setLanguage, translate } from '@/i18n';
import {
  LEGACY_APPLICATION_STATUSES,
  migrateLegacyApplicationState,
  toApplicantView,
} from '@/contracts-vendor/enums';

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
      const viewKey = toApplicantView(migrated.status, migrated.appeal, migrated.disbursement);
      expect(translate(viewKey)).toBe(translate(`assistance:workflow.status.${legacy}`));
    }
  });

  it('renders the same English label for all thirteen legacy values', async () => {
    await setLanguage('en');
    for (const legacy of LEGACY_APPLICATION_STATUSES) {
      const migrated = migrateLegacyApplicationState({ status: legacy });
      if (!migrated) continue;
      const viewKey = toApplicantView(migrated.status, migrated.appeal, migrated.disbursement);
      expect(translate(viewKey)).toBe(translate(`assistance:workflow.status.${legacy}`));
    }
  });
});
