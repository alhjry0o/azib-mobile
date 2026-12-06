// Unified application axis (M2 / ADR-0124). PURE: no imports at all, so this
// module is already inside the future contracts boundary.
// Actor-free by design: the HRD table is a plain state table. Privileged
// reopenings are declared separately instead of inventing an actor model.
export const APPLICATION_STATUSES = [
  'draft',
  'submitted',
  'under_review',
  'info_required',
  'committee_review',
  'approved',
  'rejected',
  'waitlisted',
  'suspended',
  'withdrawn',
  'closed',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export interface ApplicationTransition {
  readonly from: ApplicationStatus;
  readonly to: ApplicationStatus;
}

export const APPLICATION_TRANSITIONS: readonly ApplicationTransition[] = Object.freeze([
  Object.freeze({ from: 'draft', to: 'submitted' }),
  Object.freeze({ from: 'draft', to: 'withdrawn' }),
  Object.freeze({ from: 'submitted', to: 'under_review' }),
  Object.freeze({ from: 'submitted', to: 'withdrawn' }),
  Object.freeze({ from: 'under_review', to: 'info_required' }),
  Object.freeze({ from: 'under_review', to: 'committee_review' }),
  Object.freeze({ from: 'under_review', to: 'waitlisted' }),
  Object.freeze({ from: 'under_review', to: 'rejected' }),
  Object.freeze({ from: 'under_review', to: 'suspended' }),
  Object.freeze({ from: 'under_review', to: 'withdrawn' }),
  Object.freeze({ from: 'info_required', to: 'under_review' }),
  Object.freeze({ from: 'info_required', to: 'withdrawn' }),
  Object.freeze({ from: 'committee_review', to: 'approved' }),
  Object.freeze({ from: 'committee_review', to: 'rejected' }),
  Object.freeze({ from: 'committee_review', to: 'waitlisted' }),
  Object.freeze({ from: 'committee_review', to: 'info_required' }),
  Object.freeze({ from: 'committee_review', to: 'suspended' }),
  Object.freeze({ from: 'committee_review', to: 'withdrawn' }),
  Object.freeze({ from: 'waitlisted', to: 'committee_review' }),
  Object.freeze({ from: 'waitlisted', to: 'approved' }),
  Object.freeze({ from: 'waitlisted', to: 'closed' }),
  Object.freeze({ from: 'waitlisted', to: 'withdrawn' }),
  Object.freeze({ from: 'approved', to: 'suspended' }),
  Object.freeze({ from: 'approved', to: 'withdrawn' }),
  Object.freeze({ from: 'approved', to: 'closed' }),
  Object.freeze({ from: 'rejected', to: 'under_review' }),
  Object.freeze({ from: 'rejected', to: 'closed' }),
  Object.freeze({ from: 'suspended', to: 'under_review' }),
  Object.freeze({ from: 'suspended', to: 'closed' }),
  Object.freeze({ from: 'suspended', to: 'withdrawn' }),
  Object.freeze({ from: 'withdrawn', to: 'closed' }),
] as const);

/** Reopening a decided request requires an explicit privilege. */
export const PRIVILEGED_APPLICATION_TRANSITIONS: readonly ApplicationTransition[] =
  Object.freeze([
    Object.freeze({ from: 'rejected', to: 'under_review' }),
    Object.freeze({ from: 'suspended', to: 'under_review' }),
  ] as const);

export const TERMINAL_APPLICATION_STATUSES: readonly ApplicationStatus[] = Object.freeze([
  'closed',
] as const);

export function isApplicationStatus(value: string): value is ApplicationStatus {
  return (APPLICATION_STATUSES as readonly string[]).includes(value);
}

export function isApplicationTerminal(status: ApplicationStatus): boolean {
  return (TERMINAL_APPLICATION_STATUSES as readonly string[]).includes(status);
}

export function canApplicationTransition(from: ApplicationStatus, to: ApplicationStatus): boolean {
  return APPLICATION_TRANSITIONS.some((t) => t.from === from && t.to === to);
}

export function nextApplicationStatuses(from: ApplicationStatus): readonly ApplicationStatus[] {
  return APPLICATION_TRANSITIONS.filter((t) => t.from === from).map((t) => t.to);
}

export function requiresPrivilege(from: ApplicationStatus, to: ApplicationStatus): boolean {
  return PRIVILEGED_APPLICATION_TRANSITIONS.some((t) => t.from === from && t.to === to);
}
