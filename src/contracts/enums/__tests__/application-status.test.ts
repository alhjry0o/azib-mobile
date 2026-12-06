import {
  APPLICATION_STATUSES,
  APPLICATION_TRANSITIONS,
  PRIVILEGED_APPLICATION_TRANSITIONS,
  canApplicationTransition,
  isApplicationStatus,
  isApplicationTerminal,
  nextApplicationStatuses,
  requiresPrivilege,
} from '../application-status';

describe('unified application axis', () => {
  it('declares exactly eleven statuses', () => {
    expect(APPLICATION_STATUSES.length).toBe(11);
    expect(new Set(APPLICATION_STATUSES).size).toBe(11);
  });

  it('accepts every declared transition', () => {
    for (const transition of APPLICATION_TRANSITIONS) {
      expect(canApplicationTransition(transition.from, transition.to)).toBe(true);
    }
  });

  it('rejects every undeclared pair', () => {
    let rejected = 0;
    for (const from of APPLICATION_STATUSES) {
      for (const to of APPLICATION_STATUSES) {
        if (APPLICATION_TRANSITIONS.some((t) => t.from === from && t.to === to)) continue;
        rejected += 1;
        expect(canApplicationTransition(from, to)).toBe(false);
      }
    }
    expect(rejected).toBeGreaterThan(0);
  });

  it('closed is terminal and has no outgoing transitions', () => {
    expect(isApplicationTerminal('closed')).toBe(true);
    expect(nextApplicationStatuses('closed')).toEqual([]);
    for (const status of APPLICATION_STATUSES) {
      if (status === 'closed') continue;
      expect(isApplicationTerminal(status)).toBe(false);
    }
  });

  it('every non-terminal status has at least one outgoing transition', () => {
    for (const status of APPLICATION_STATUSES) {
      if (status === 'closed') continue;
      expect(nextApplicationStatuses(status).length).toBeGreaterThan(0);
    }
  });

  it('matches the HRD table row by row', () => {
    expect(nextApplicationStatuses('draft')).toEqual(['submitted', 'withdrawn']);
    expect(nextApplicationStatuses('submitted')).toEqual(['under_review', 'withdrawn']);
    expect(nextApplicationStatuses('under_review')).toEqual([
      'info_required',
      'committee_review',
      'waitlisted',
      'rejected',
      'suspended',
      'withdrawn',
    ]);
    expect(nextApplicationStatuses('info_required')).toEqual(['under_review', 'withdrawn']);
    expect(nextApplicationStatuses('committee_review')).toEqual([
      'approved',
      'rejected',
      'waitlisted',
      'info_required',
      'suspended',
      'withdrawn',
    ]);
    expect(nextApplicationStatuses('waitlisted')).toEqual([
      'committee_review',
      'approved',
      'closed',
      'withdrawn',
    ]);
    expect(nextApplicationStatuses('approved')).toEqual(['suspended', 'withdrawn', 'closed']);
    expect(nextApplicationStatuses('rejected')).toEqual(['under_review', 'closed']);
    expect(nextApplicationStatuses('suspended')).toEqual(['under_review', 'closed', 'withdrawn']);
    expect(nextApplicationStatuses('withdrawn')).toEqual(['closed']);
  });

  it('marks reopenings as privileged', () => {
    expect(PRIVILEGED_APPLICATION_TRANSITIONS.length).toBe(2);
    expect(requiresPrivilege('rejected', 'under_review')).toBe(true);
    expect(requiresPrivilege('suspended', 'under_review')).toBe(true);
    expect(requiresPrivilege('draft', 'submitted')).toBe(false);
  });

  it('guards unknown values', () => {
    expect(isApplicationStatus('under_review')).toBe(true);
    expect(isApplicationStatus('reviewing')).toBe(false);
    expect(isApplicationStatus('disbursed')).toBe(false);
    expect(isApplicationStatus('')).toBe(false);
  });
});
