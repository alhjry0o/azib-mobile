import {
  WORKFLOW_STATUSES,
  WORKFLOW_TRANSITIONS,
  assertTransition,
  canTransition,
  isTerminal,
  nextStatuses,
  toWorkflowStatus,
  type WorkflowStatus,
} from '../workflow';

describe('workflow machine (unified axis)', () => {
  it('accepts every declared transition', () => {
    for (const transition of WORKFLOW_TRANSITIONS) {
      expect(canTransition(transition.from, transition.to, transition.actor)).toBe(true);
      expect(assertTransition(transition.from, transition.to, transition.actor).ok).toBe(true);
    }
  });

  it('rejects every pair that is not declared', () => {
    let rejected = 0;
    for (const from of WORKFLOW_STATUSES) {
      for (const to of WORKFLOW_STATUSES) {
        if (WORKFLOW_TRANSITIONS.some((t) => t.from === from && t.to === to)) continue;
        rejected += 1;
        expect(canTransition(from, to)).toBe(false);
        const result = assertTransition(from, to);
        expect(result.ok).toBe(false);
        if (!result.ok) expect(result.error.meta.code).toBe('INVALID_TRANSITION');
      }
    }
    expect(rejected).toBeGreaterThan(0);
  });

  it('enforces the actor when one is supplied', () => {
    expect(canTransition('under_review', 'rejected', 'reviewer')).toBe(true);
    expect(canTransition('under_review', 'rejected', 'applicant')).toBe(false);
    expect(canTransition('committee_review', 'approved', 'reviewer')).toBe(true);
    expect(canTransition('under_review', 'approved')).toBe(false);
  });

  it('only closed is terminal and has no outgoing transitions', () => {
    expect(isTerminal('closed')).toBe(true);
    expect(nextStatuses('closed')).toEqual([]);
    for (const status of WORKFLOW_STATUSES) {
      if (status !== 'closed') expect(isTerminal(status)).toBe(false);
    }
  });

  it('lists the applicant options from draft', () => {
    expect(nextStatuses('draft', 'applicant')).toEqual(['submitted', 'withdrawn']);
  });

  it('maps the unified repository vocabulary identically', () => {
    expect(toWorkflowStatus('under_review')).toBe('under_review');
    expect(toWorkflowStatus('info_required')).toBe('info_required');
    expect(toWorkflowStatus('closed')).toBe('closed');
  });

  it('covers all eleven statuses in the transition table', () => {
    const touched = new Set<WorkflowStatus>();
    for (const transition of WORKFLOW_TRANSITIONS) {
      touched.add(transition.from);
      touched.add(transition.to);
    }
    expect(WORKFLOW_STATUSES.length).toBe(11);
    for (const status of WORKFLOW_STATUSES) expect(touched.has(status)).toBe(true);
  });
});
