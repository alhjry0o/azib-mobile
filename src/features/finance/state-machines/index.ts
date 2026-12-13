// M2b.2: the three machine shims are deleted; this barrel re-exports the
// vendored machines under the SAME names. Names and order are unchanged.
export type {
  DonationTransition,
  DonationWorkflowStatus,
} from '@/contracts-vendor/state-machines/donation-machine';
export {
  CLIENT_WRITABLE_DONATION_STATUSES,
  DONATION_STATUSES,
  DONATION_TRANSITIONS,
  assertClientDonationWrite,
  assertDonationTransition,
  canDonationTransition,
  isDonationTerminal,
  isDonationWorkflowStatus,
  nextDonationStatuses,
  toDonationWorkflowStatus,
} from '@/contracts-vendor/state-machines/donation-machine';
export type {
  DisbursementTransition,
  DisbursementWorkflowStatus,
} from '@/contracts-vendor/state-machines/disbursement-machine';
export {
  DISBURSEMENT_STATUSES,
  DISBURSEMENT_TRANSITIONS,
  assertDisbursementTransition,
  canDisbursementTransition,
  isDisbursementTerminal,
  isDisbursementWorkflowStatus,
  nextDisbursementStatuses,
  toDisbursementWorkflowStatus,
} from '@/contracts-vendor/state-machines/disbursement-machine';
export {
  DISBURSABLE_APPLICATION_STATUSES,
  assertAmountWithinCap,
  assertApplicationDisbursable,
  assertDistinctMakerChecker,
  assertPositiveIntegerAmount,
  assertProofReference,
  committedTotal,
} from '@/contracts-vendor/state-machines/guards';
