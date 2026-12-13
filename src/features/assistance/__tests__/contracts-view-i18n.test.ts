// RELOCATED i18n assertions (the two translate-dependent cases of the former
// src/contracts/enums/__tests__/applicant-view.test.ts). The eight PURE cases
// are covered by the package's own applicant-view.pure.test.ts — no coverage lost.
import { translate } from '@/i18n';
import {
  APPLICATION_STATUSES,
  DONATION_DISPLAY_CATEGORIES,
  donationDisplayKey,
  toApplicantView,
} from '@/contracts-vendor/enums';

describe('vendored display keys resolve in the app bundle', () => {
  it('resolves a display key for every unified status', () => {
    for (const status of APPLICATION_STATUSES) {
      const key = toApplicantView(status, 'none', 'none');
      expect(key.startsWith('assistance:workflow.status.')).toBe(true);
      expect(translate(key)).not.toBe(key);
    }
    expect(DONATION_DISPLAY_CATEGORIES.length).toBe(4);
  });

  it('resolves a display key for every donation category', () => {
    for (const status of ['intent_created', 'verified', 'declined', 'cancelled']) {
      const key = donationDisplayKey(status);
      expect(translate(key)).not.toBe(key);
    }
  });
});
