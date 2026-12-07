// Appeal and disbursement axes + the cross-axis invariants (HRD M2 §3).
// The disbursement axis here is the UNIFIED ADMIN PROJECTION (5 values).
// It does NOT delete the working finance statuses 'disputed' / 'rejected'
// (owner decision D-6) — those stay in the finance contract.
import type { ApplicationStatus } from './application-status';

export const APPEAL_STATUSES = ['none', 'open', 'resolved'] as const;
export type AppealStatus = (typeof APPEAL_STATUSES)[number];

export const DISBURSEMENT_STATUSES = [
  'none',
  'proposed',
  'approved',
  'paid_recorded',
  'confirmed',
] as const;
export type DisbursementStatus = (typeof DISBURSEMENT_STATUSES)[number];

export interface AxisTransition<T extends string> {
  readonly from: T;
  readonly to: T;
}

export const APPEAL_TRANSITIONS: readonly AxisTransition<AppealStatus>[] = Object.freeze([
  Object.freeze({ from: 'none', to: 'open' }),
  Object.freeze({ from: 'open', to: 'resolved' }),
] as const);

export const DISBURSEMENT_TRANSITIONS: readonly AxisTransition<DisbursementStatus>[] =
  Object.freeze([
    Object.freeze({ from: 'none', to: 'proposed' }),
    Object.freeze({ from: 'proposed', to: 'approved' }),
    Object.freeze({ from: 'proposed', to: 'none' }),
    Object.freeze({ from: 'approved', to: 'paid_recorded' }),
    Object.freeze({ from: 'approved', to: 'none' }),
    Object.freeze({ from: 'paid_recorded', to: 'confirmed' }),
  ] as const);

export function isAppealStatus(value: string): value is AppealStatus {
  return (APPEAL_STATUSES as readonly string[]).includes(value);
}

export function isDisbursementStatus(value: string): value is DisbursementStatus {
  return (DISBURSEMENT_STATUSES as readonly string[]).includes(value);
}

export function canAppealTransition(from: AppealStatus, to: AppealStatus): boolean {
  return APPEAL_TRANSITIONS.some((t) => t.from === from && t.to === to);
}

export function canDisbursementTransition(
  from: DisbursementStatus,
  to: DisbursementStatus,
): boolean {
  return DISBURSEMENT_TRANSITIONS.some((t) => t.from === from && t.to === to);
}

export function isDisbursementTerminal(status: DisbursementStatus): boolean {
  return status === 'confirmed';
}

/** An appeal may only open on a rejected request. */
export function canOpenAppeal(applicationStatus: string, appeal: AppealStatus): boolean {
  return applicationStatus === 'rejected' && appeal === 'none';
}

/** A disbursement may only start on an approved request. */
export function canStartDisbursement(
  applicationStatus: string,
  disbursement: DisbursementStatus,
): boolean {
  return applicationStatus === 'approved' && disbursement === 'none';
}

export interface UnifiedApplicationState {
  readonly status: ApplicationStatus;
  readonly appeal: AppealStatus;
  readonly disbursement: DisbursementStatus;
}

export const DISBURSEMENT_ALLOWED_STATUSES: readonly string[] = Object.freeze([
  'approved',
  'closed',
  'suspended',
] as const);

/**
 * Returns violation CODES (never throws, never a Result) so this module stays
 * dependency-free. The service layer turns codes into AppError in M2.2.
 */
export function crossAxisViolations(state: UnifiedApplicationState): readonly string[] {
  const violations: string[] = [];
  if (!isAppealStatus(state.appeal)) violations.push('INVALID_APPEAL_STATUS');
  if (!isDisbursementStatus(state.disbursement)) violations.push('INVALID_DISBURSEMENT_STATUS');
  if (state.appeal === 'open' && state.status !== 'rejected') {
    violations.push('APPEAL_REQUIRES_REJECTED');
  }
  if (
    state.disbursement !== 'none' &&
    !DISBURSEMENT_ALLOWED_STATUSES.includes(state.status)
  ) {
    violations.push('DISBURSEMENT_REQUIRES_APPROVED');
  }
  return Object.freeze(violations);
}

export function isUnifiedStateValid(state: UnifiedApplicationState): boolean {
  return crossAxisViolations(state).length === 0;
}
