export type { ApplicationStatus, ApplicationTransition } from './application-status';
export {
  APPLICATION_STATUSES,
  APPLICATION_TRANSITIONS,
  PRIVILEGED_APPLICATION_TRANSITIONS,
  TERMINAL_APPLICATION_STATUSES,
  canApplicationTransition,
  isApplicationStatus,
  isApplicationTerminal,
  nextApplicationStatuses,
  requiresPrivilege,
} from './application-status';
export type {
  AppealStatus,
  AxisTransition,
  DisbursementStatus,
  UnifiedApplicationState,
} from './axes';
export {
  APPEAL_STATUSES,
  APPEAL_TRANSITIONS,
  DISBURSEMENT_ALLOWED_STATUSES,
  DISBURSEMENT_STATUSES,
  DISBURSEMENT_TRANSITIONS,
  canAppealTransition,
  canDisbursementTransition,
  canOpenAppeal,
  canStartDisbursement,
  crossAxisViolations,
  isAppealStatus,
  isDisbursementStatus,
  isDisbursementTerminal,
  isUnifiedStateValid,
} from './axes';
export type { LegacyApplicationStatus, LegacyMigrationInput } from './legacy-application';
export {
  LEGACY_APPLICATION_STATUSES,
  isLegacyApplicationStatus,
  legacyMigrationCoverage,
  migrateLegacyApplicationState,
  normalizeApplicationState,
} from './legacy-application';
export { toApplicantView } from './applicant-view';
export type { DonationDisplayCategory } from './donation-display';
export {
  DONATION_DISPLAY_CATEGORIES,
  donationDisplayCategory,
  donationDisplayKey,
} from './donation-display';
// M2.3 — finance vocabularies. Aliased here because `DisbursementStatus` above
// is the UNIFIED ADMIN axis; consumers wanting the finance union import it from
// './disbursement' directly (or use the Finance* alias).
export type {
  DisbursementActor,
  DisbursementEvent,
  DisbursementStatus as FinanceDisbursementStatus,
} from './disbursement';
export type {
  DonationActor,
  DonationEvent,
  DonationStatus as FinanceDonationStatus,
} from './donation';
// P17.2 — projection of the finance vocabulary onto the unified axis.
export { deriveDisbursementAxis, projectDisbursementRow } from './disbursement-axis';
