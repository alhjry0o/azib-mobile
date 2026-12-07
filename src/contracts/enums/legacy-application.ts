// Full 13-value legacy table (HRD M2 §4). Nothing is left outside the table.
// Fail-safe defaults never grant a right that was not evidenced.
import type { ApplicationStatus } from './application-status';
import { isApplicationStatus } from './application-status';
import type { AppealStatus, DisbursementStatus, UnifiedApplicationState } from './axes';

export const LEGACY_APPLICATION_STATUSES = [
  'draft',
  'submitted',
  'in_review',
  'reviewing',
  'info_requested',
  'approved',
  'rejected',
  'appealed',
  'appeal_resolved',
  'disbursing',
  'disbursed',
  'completed',
  'cancelled',
] as const;
export type LegacyApplicationStatus = (typeof LEGACY_APPLICATION_STATUSES)[number];

export function isLegacyApplicationStatus(value: string): value is LegacyApplicationStatus {
  return (LEGACY_APPLICATION_STATUSES as readonly string[]).includes(value);
}

export interface LegacyMigrationInput {
  readonly status: string;
  /** Required to resolve an appeal honestly; defaults to 'rejected'. */
  readonly appealOutcome?: 'approved' | 'rejected';
  /** Which disbursement stage a legacy 'disbursing' had; defaults to 'proposed'. */
  readonly disbursementStage?: Exclude<DisbursementStatus, 'none' | 'confirmed'>;
  /** Only an evidenced receipt yields 'confirmed'; otherwise 'paid_recorded'. */
  readonly receiptConfirmed?: boolean;
}

/**
 * Maps a legacy status onto the three unified axes.
 * Returns null for an unknown value — never a silent fallback to draft.
 */
export function migrateLegacyApplicationState(
  input: LegacyMigrationInput,
): UnifiedApplicationState | null {
  if (!isLegacyApplicationStatus(input.status)) return null;
  const legacy: LegacyApplicationStatus = input.status;

  const build = (
    status: ApplicationStatus,
    appeal: AppealStatus = 'none',
    disbursement: DisbursementStatus = 'none',
  ): UnifiedApplicationState => Object.freeze({ status, appeal, disbursement });

  switch (legacy) {
    case 'draft':
      return build('draft');
    case 'submitted':
      return build('submitted');
    case 'in_review':
    case 'reviewing':
      return build('under_review');
    case 'info_requested':
      return build('info_required');
    case 'approved':
      return build('approved');
    case 'rejected':
      return build('rejected');
    case 'appealed':
      return build('rejected', 'open');
    case 'appeal_resolved':
      return build(input.appealOutcome === 'approved' ? 'approved' : 'rejected', 'resolved');
    case 'disbursing':
      return build('approved', 'none', input.disbursementStage ?? 'proposed');
    case 'disbursed':
      return build('closed', 'none', input.receiptConfirmed === true ? 'confirmed' : 'paid_recorded');
    case 'completed':
      return build('closed', 'none', 'confirmed');
    case 'cancelled':
      return build('withdrawn');
    default:
      return null;
  }
}

/** Every legacy value must be migratable — used by the completeness test. */
export function legacyMigrationCoverage(): readonly LegacyApplicationStatus[] {
  return LEGACY_APPLICATION_STATUSES.filter(
    (status) => migrateLegacyApplicationState({ status }) !== null,
  );
}

/**
 * Read-boundary normalisation. Accepts EITHER vocabulary and always returns the
 * unified axes. Existing axis values win over anything inferred from a legacy
 * status, so a migrated row is never downgraded.
 * Unknown values return null — the caller decides, never a silent draft.
 */
export function normalizeApplicationState(
  status: string,
  appeal?: AppealStatus | null,
  disbursement?: DisbursementStatus | null,
): UnifiedApplicationState | null {
  const base = isApplicationStatus(status)
    ? Object.freeze({ status, appeal: 'none' as AppealStatus, disbursement: 'none' as DisbursementStatus })
    : migrateLegacyApplicationState({ status });
  if (!base) return null;
  return Object.freeze({
    status: base.status,
    appeal: appeal ?? base.appeal,
    disbursement: disbursement ?? base.disbursement,
  });
}
