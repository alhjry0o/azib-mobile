import { getLanguage, setLanguage, translate } from '@/i18n';
import { toApplicantView } from '../applicant-view';
import {
  LEGACY_APPLICATION_STATUSES,
  isLegacyApplicationStatus,
  legacyMigrationCoverage,
  migrateLegacyApplicationState,
} from '../legacy-application';
import { isUnifiedStateValid } from '../axes';

describe('legacy migration covers all thirteen values', () => {
  it('leaves nothing outside the table', () => {
    expect(LEGACY_APPLICATION_STATUSES.length).toBe(13);
    expect(legacyMigrationCoverage().length).toBe(13);
    for (const status of LEGACY_APPLICATION_STATUSES) {
      expect(migrateLegacyApplicationState({ status })).not.toBeNull();
    }
  });

  it('maps every legacy value to the documented target', () => {
    expect(migrateLegacyApplicationState({ status: 'draft' })).toEqual({
      status: 'draft',
      appeal: 'none',
      disbursement: 'none',
    });
    expect(migrateLegacyApplicationState({ status: 'in_review' })?.status).toBe('under_review');
    expect(migrateLegacyApplicationState({ status: 'reviewing' })?.status).toBe('under_review');
    expect(migrateLegacyApplicationState({ status: 'info_requested' })?.status).toBe(
      'info_required',
    );
    expect(migrateLegacyApplicationState({ status: 'appealed' })).toEqual({
      status: 'rejected',
      appeal: 'open',
      disbursement: 'none',
    });
    expect(migrateLegacyApplicationState({ status: 'cancelled' })?.status).toBe('withdrawn');
  });

  it('resolves an appeal by its recorded outcome, defaulting to rejected', () => {
    expect(migrateLegacyApplicationState({ status: 'appeal_resolved' })).toEqual({
      status: 'rejected',
      appeal: 'resolved',
      disbursement: 'none',
    });
    expect(
      migrateLegacyApplicationState({ status: 'appeal_resolved', appealOutcome: 'approved' }),
    ).toEqual({ status: 'approved', appeal: 'resolved', disbursement: 'none' });
  });

  it('never grants a receipt confirmation without evidence', () => {
    expect(migrateLegacyApplicationState({ status: 'disbursed' })).toEqual({
      status: 'closed',
      appeal: 'none',
      disbursement: 'paid_recorded',
    });
    expect(
      migrateLegacyApplicationState({ status: 'disbursed', receiptConfirmed: true }),
    ).toEqual({ status: 'closed', appeal: 'none', disbursement: 'confirmed' });
    expect(migrateLegacyApplicationState({ status: 'completed' })?.disbursement).toBe(
      'confirmed',
    );
  });

  it('keeps a legacy disbursing stage when supplied, else proposes', () => {
    expect(migrateLegacyApplicationState({ status: 'disbursing' })?.disbursement).toBe(
      'proposed',
    );
    expect(
      migrateLegacyApplicationState({ status: 'disbursing', disbursementStage: 'paid_recorded' })
        ?.disbursement,
    ).toBe('paid_recorded');
  });

  it('every migrated state satisfies the cross-axis invariants', () => {
    for (const status of LEGACY_APPLICATION_STATUSES) {
      const migrated = migrateLegacyApplicationState({ status });
      expect(migrated).not.toBeNull();
      if (migrated) expect(isUnifiedStateValid(migrated)).toBe(true);
    }
  });

  it('refuses an unknown value instead of falling back to draft', () => {
    expect(migrateLegacyApplicationState({ status: 'received' })).toBeNull();
    expect(migrateLegacyApplicationState({ status: '' })).toBeNull();
    expect(isLegacyApplicationStatus('under_review')).toBe(false);
  });
});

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
        migrated.status as never,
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
        migrated.status as never,
        migrated.appeal,
        migrated.disbursement,
      );
      expect(translate(viewKey)).toBe(translate(`assistance:workflow.status.${legacy}`));
    }
  });
});
