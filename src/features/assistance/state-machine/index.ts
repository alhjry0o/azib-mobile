// M2b.2: the workflow shim is deleted; the barrel re-exports the vendored
// machine under the SAME names, so every consumer stays unchanged.
export type {
  WorkflowActor,
  WorkflowStatus,
  WorkflowTransition,
} from '@/contracts-vendor/state-machines/workflow';
export {
  WORKFLOW_STATUSES,
  WORKFLOW_TRANSITIONS,
  assertTransition,
  canTransition,
  isTerminal,
  isWorkflowStatus,
  nextStatuses,
  toWorkflowStatus,
} from '@/contracts-vendor/state-machines/workflow';
