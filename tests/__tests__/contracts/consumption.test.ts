// CONSUMPTION PROBE (M2b.1). Imports the REAL published package — no mock.
// Its only job is to prove that Metro/Jest/tsc can resolve and execute the
// Git dependency at tag v0.1.0: root + subpaths + declaration files.
// Nothing in src/ is repointed in this part, so a failure here is isolated to
// this suite and the 350 existing suites stay green.
import * as contracts from 'azib-contracts';
import { normalizeApplicationState } from 'azib-contracts/enums';
import { SMALL_NUMBER_THRESHOLD, suppressSmallNumber } from 'azib-contracts/privacy';
import { contrastRatio, palette, semanticColors } from 'azib-contracts/tokens';
import {
  WORKFLOW_STATUSES,
  assertDisbursementTransition,
  canTransition,
} from 'azib-contracts/state-machines';

// TYPE-ONLY imports: these compile only if the shipped .d.ts files resolve.
import type { ApplicationStatus, UnifiedApplicationState } from 'azib-contracts';
import type { FinanceDisbursementStatus } from 'azib-contracts/enums';
import type { TypographyVariant } from 'azib-contracts/tokens';

const typedState: UnifiedApplicationState = {
  status: 'under_review',
  appeal: 'none',
  disbursement: 'none',
};
const typedStatus: ApplicationStatus = 'committee_review';
const typedFinance: FinanceDisbursementStatus = 'paid_recorded';
const typedVariant: TypographyVariant = 'bodyStrong';

describe('azib-contracts consumption probe', () => {
  it('resolves the root barrel and exposes the unified 11-value axis', () => {
    expect(contracts.APPLICATION_STATUSES.length).toBe(11);
    expect(contracts.APPLICATION_STATUSES).toContain('committee_review');
    expect(typeof contracts.migrateLegacyApplicationState).toBe('function');
  });

  it('resolves ./enums and migrates a legacy status on read', () => {
    expect(normalizeApplicationState('reviewing')?.status).toBe('under_review');
    expect(normalizeApplicationState('disbursed')?.disbursement).toBe('paid_recorded');
    expect(normalizeApplicationState('not-a-status')).toBeNull();
  });

  it('resolves ./privacy and keeps the provisional threshold at ten', () => {
    expect(SMALL_NUMBER_THRESHOLD).toBe(10);
    expect(suppressSmallNumber(9).kind).toBe('suppressed');
    expect(suppressSmallNumber(10).kind).toBe('value');
  });

  it('resolves ./tokens and keeps the identity colours byte-identical', () => {
    expect(semanticColors.text.secondary).toBe('#A7A2B3');
    expect(palette.black[900]).toBe('#09080F');
    expect(semanticColors.accent.fill).toBe('#7136C9');
    expect(semanticColors.gold.fill).toBe('#D9A928');
  });

  it('runs the pure contrast helper from the package', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeGreaterThan(20.9);
    expect(contrastRatio(semanticColors.text.primary, semanticColors.bg.canvas)).toBeGreaterThanOrEqual(4.5);
  });

  it('resolves ./state-machines and enforces the declared actors', () => {
    expect(WORKFLOW_STATUSES.length).toBe(11);
    expect(canTransition('draft', 'submitted', 'applicant')).toBe(true);
    expect(canTransition('under_review', 'approved')).toBe(false);
    expect(canTransition('committee_review', 'approved', 'reviewer')).toBe(true);
  });

  it('keeps Maker≠Checker inside the shipped disbursement machine', () => {
    expect(assertDisbursementTransition('proposed', 'approved', 'checker').ok).toBe(true);
    expect(assertDisbursementTransition('proposed', 'approved', 'maker').ok).toBe(false);
    expect(assertDisbursementTransition('paid_recorded', 'confirmed', 'beneficiary').ok).toBe(true);
  });

  it('type-only imports resolve, and the typed values are real statuses', () => {
    expect(contracts.APPLICATION_STATUSES).toContain(typedStatus);
    expect(contracts.isUnifiedStateValid(typedState)).toBe(true);
    expect(typedFinance).toBe('paid_recorded');
    expect(typeof typedVariant).toBe('string');
  });
});
