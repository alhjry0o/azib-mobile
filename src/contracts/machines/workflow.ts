// Unified application machine. Pure: relative imports only, so this file can be
// copied verbatim into azib-contracts. Appeal and disbursement are separate axes
// handled by the service, never as application statuses.
import { AppError } from '../errors';
import type { Result } from '../result';
import {
  APPLICATION_STATUSES,
  isApplicationStatus,
  isApplicationTerminal,
  type ApplicationStatus,
} from '../enums/application-status';

export const WORKFLOW_STATUSES = APPLICATION_STATUSES;
export type WorkflowStatus = ApplicationStatus;
export type WorkflowActor = 'applicant' | 'reviewer' | 'finance' | 'system';

export interface WorkflowTransition {
  readonly from: WorkflowStatus;
  readonly to: WorkflowStatus;
  readonly actor: WorkflowActor;
}

export const WORKFLOW_TRANSITIONS: readonly WorkflowTransition[] = Object.freeze([
  Object.freeze({ from: 'draft', to: 'submitted', actor: 'applicant' }),
  Object.freeze({ from: 'draft', to: 'withdrawn', actor: 'applicant' }),
  Object.freeze({ from: 'submitted', to: 'under_review', actor: 'reviewer' }),
  Object.freeze({ from: 'submitted', to: 'withdrawn', actor: 'applicant' }),
  Object.freeze({ from: 'under_review', to: 'info_required', actor: 'reviewer' }),
  Object.freeze({ from: 'under_review', to: 'committee_review', actor: 'reviewer' }),
  Object.freeze({ from: 'under_review', to: 'waitlisted', actor: 'reviewer' }),
  Object.freeze({ from: 'under_review', to: 'rejected', actor: 'reviewer' }),
  Object.freeze({ from: 'under_review', to: 'suspended', actor: 'reviewer' }),
  Object.freeze({ from: 'under_review', to: 'withdrawn', actor: 'applicant' }),
  Object.freeze({ from: 'info_required', to: 'under_review', actor: 'applicant' }),
  Object.freeze({ from: 'info_required', to: 'withdrawn', actor: 'applicant' }),
  Object.freeze({ from: 'committee_review', to: 'approved', actor: 'reviewer' }),
  Object.freeze({ from: 'committee_review', to: 'rejected', actor: 'reviewer' }),
  Object.freeze({ from: 'committee_review', to: 'waitlisted', actor: 'reviewer' }),
  Object.freeze({ from: 'committee_review', to: 'info_required', actor: 'reviewer' }),
  Object.freeze({ from: 'committee_review', to: 'suspended', actor: 'reviewer' }),
  Object.freeze({ from: 'committee_review', to: 'withdrawn', actor: 'applicant' }),
  Object.freeze({ from: 'waitlisted', to: 'committee_review', actor: 'reviewer' }),
  Object.freeze({ from: 'waitlisted', to: 'approved', actor: 'reviewer' }),
  Object.freeze({ from: 'waitlisted', to: 'closed', actor: 'reviewer' }),
  Object.freeze({ from: 'waitlisted', to: 'withdrawn', actor: 'applicant' }),
  Object.freeze({ from: 'approved', to: 'suspended', actor: 'reviewer' }),
  Object.freeze({ from: 'approved', to: 'withdrawn', actor: 'applicant' }),
  Object.freeze({ from: 'approved', to: 'closed', actor: 'reviewer' }),
  Object.freeze({ from: 'rejected', to: 'under_review', actor: 'reviewer' }),
  Object.freeze({ from: 'rejected', to: 'closed', actor: 'reviewer' }),
  Object.freeze({ from: 'suspended', to: 'under_review', actor: 'reviewer' }),
  Object.freeze({ from: 'suspended', to: 'closed', actor: 'reviewer' }),
  Object.freeze({ from: 'suspended', to: 'withdrawn', actor: 'applicant' }),
  Object.freeze({ from: 'withdrawn', to: 'closed', actor: 'reviewer' }),
] as const);

export function isWorkflowStatus(value: string): value is WorkflowStatus {
  return isApplicationStatus(value);
}

/** The repository already speaks the unified axis; unknown values fall back. */
export function toWorkflowStatus(status: ApplicationStatus): WorkflowStatus {
  return isWorkflowStatus(status) ? status : 'draft';
}

export function isTerminal(status: WorkflowStatus): boolean {
  return isApplicationTerminal(status);
}

export function canTransition(
  from: WorkflowStatus,
  to: WorkflowStatus,
  actor?: WorkflowActor,
): boolean {
  return WORKFLOW_TRANSITIONS.some(
    (transition) =>
      transition.from === from &&
      transition.to === to &&
      (actor === undefined || transition.actor === actor),
  );
}

export function nextStatuses(
  from: WorkflowStatus,
  actor?: WorkflowActor,
): readonly WorkflowStatus[] {
  return WORKFLOW_TRANSITIONS.filter(
    (transition) =>
      transition.from === from && (actor === undefined || transition.actor === actor),
  ).map((transition) => transition.to);
}

export function assertTransition(
  from: WorkflowStatus,
  to: WorkflowStatus,
  actor?: WorkflowActor,
): Result<WorkflowStatus> {
  if (canTransition(from, to, actor)) return { ok: true, value: to };
  return {
    ok: false,
    error: AppError.conflict({
      code: 'INVALID_TRANSITION',
      context: { from, to, actor: actor ?? 'any' },
    }),
  };
}
