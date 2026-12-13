// CONSUMPTION PROBE on the VENDOR tree (M2b.2). Imports the real vendored code —
// no mock. Proves resolution, transformation and declaration files all work
// under Jest, and that the permanent core boundary points at the vendor.
import * as contracts from '@/contracts-vendor';
import { normalizeApplicationState } from '@/contracts-vendor/enums';
import { SMALL_NUMBER_THRESHOLD, suppressSmallNumber } from '@/contracts-vendor/privacy';
import { contrastRatio, palette, semanticColors } from '@/contracts-vendor/tokens';
import {
  WORKFLOW_STATUSES,
  assertDisbursementTransition,
  canTransition,
} from '@/contracts-vendor/state-machines';
import { AppError } from '@/core/errors';
import { ok } from '@/core/result';
import { AppError as VendoredAppError } from '@/contracts-vendor/errors';
import { ok as vendoredOk } from '@/contracts-vendor/result';

import type { ApplicationStatus, UnifiedApplicationState } from '@/contracts-vendor';
import type { DisbursementStatus } from '@/contracts-vendor/enums/disbursement';
import type { TypographyVariant } from '@/contracts-vendor/tokens';

const typedState: UnifiedApplicationState = {
  status: 'under_review',
  appeal: 'none',
  disbursement: 'none',
};
const typedStatus: ApplicationStatus = 'committee_review';
const typedFinance: DisbursementStatus = 'paid_recorded';
const typedVariant: TypographyVariant = 'bodyStrong';

describe('vendored contracts consumption', () => {
  it('resolves the root barrel and the unified 11-value axis', () => {
    expect(contracts.APPLICATION_STATUSES.length).toBe(11);
    expect(contracts.APPLICATION_STATUSES).toContain('committee_review');
    expect(typeof contracts.migrateLegacyApplicationState).toBe('function');
  });

  it('migrates legacy statuses through the vendored read boundary', () => {
    expect(normalizeApplicationState('reviewing')?.status).toBe('under_review');
    expect(normalizeApplicationState('disbursed')?.disbursement).toBe('paid_recorded');
    expect(normalizeApplicationState('not-a-status')).toBeNull();
  });

  it('keeps the suppression threshold at ten', () => {
    expect(SMALL_NUMBER_THRESHOLD).toBe(10);
    expect(suppressSmallNumber(9).kind).toBe('suppressed');
    expect(suppressSmallNumber(10).kind).toBe('value');
  });

  it('keeps identity colours byte-identical and contrast above AA', () => {
    expect(semanticColors.text.secondary).toBe('#A7A2B3');
    expect(palette.black[900]).toBe('#09080F');
    expect(contrastRatio('#FFFFFF', '#000000')).toBeGreaterThan(20.9);
  });

  it('enforces the declared actors in the vendored machines', () => {
    expect(WORKFLOW_STATUSES.length).toBe(11);
    expect(canTransition('draft', 'submitted', 'applicant')).toBe(true);
    expect(canTransition('under_review', 'approved')).toBe(false);
    expect(assertDisbursementTransition('proposed', 'approved', 'maker').ok).toBe(false);
    expect(assertDisbursementTransition('paid_recorded', 'confirmed', 'beneficiary').ok).toBe(true);
  });

  it('the permanent core boundary IS the vendor (identity, not a copy)', () => {
    expect(AppError).toBe(VendoredAppError);
    expect(ok).toBe(vendoredOk);
  });

  it('declaration files resolve for root and deep subpaths', () => {
    expect(contracts.APPLICATION_STATUSES).toContain(typedStatus);
    expect(contracts.isUnifiedStateValid(typedState)).toBe(true);
    expect(typedFinance).toBe('paid_recorded');
    expect(typeof typedVariant).toBe('string');
  });

  it('vendored schemas load against the local zod without a runtime error', () => {
    expect(typeof contracts.ApplicationStatusSchema.safeParse).toBe('function');
    expect(contracts.ApplicationStatusSchema.safeParse('under_review').success).toBe(true);
    expect(contracts.ApplicationStatusSchema.safeParse('reviewing').success).toBe(false);
  });
});
