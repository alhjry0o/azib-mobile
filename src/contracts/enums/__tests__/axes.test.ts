import {
  APPEAL_STATUSES,
  APPEAL_TRANSITIONS,
  DISBURSEMENT_STATUSES,
  DISBURSEMENT_TRANSITIONS,
  canAppealTransition,
  canDisbursementTransition,
  canOpenAppeal,
  canStartDisbursement,
  crossAxisViolations,
  isDisbursementTerminal,
  isUnifiedStateValid,
} from '../axes';

describe('appeal axis', () => {
  it('declares three values and two transitions', () => {
    expect(APPEAL_STATUSES).toEqual(['none', 'open', 'resolved']);
    expect(APPEAL_TRANSITIONS.length).toBe(2);
    expect(canAppealTransition('none', 'open')).toBe(true);
    expect(canAppealTransition('open', 'resolved')).toBe(true);
  });

  it('never allows a second appeal after resolution', () => {
    expect(canAppealTransition('resolved', 'open')).toBe(false);
    expect(canAppealTransition('resolved', 'none')).toBe(false);
    expect(canAppealTransition('open', 'none')).toBe(false);
  });

  it('opens only on a rejected request with no prior appeal', () => {
    expect(canOpenAppeal('rejected', 'none')).toBe(true);
    expect(canOpenAppeal('approved', 'none')).toBe(false);
    expect(canOpenAppeal('under_review', 'none')).toBe(false);
    expect(canOpenAppeal('rejected', 'resolved')).toBe(false);
  });
});

describe('disbursement axis (unified admin projection)', () => {
  it('declares five values', () => {
    expect(DISBURSEMENT_STATUSES).toEqual([
      'none',
      'proposed',
      'approved',
      'paid_recorded',
      'confirmed',
    ]);
    expect(DISBURSEMENT_TRANSITIONS.length).toBe(6);
  });

  it('starts only on an approved request', () => {
    expect(canStartDisbursement('approved', 'none')).toBe(true);
    expect(canStartDisbursement('under_review', 'none')).toBe(false);
    expect(canStartDisbursement('approved', 'proposed')).toBe(false);
  });

  it('never pays before approval and never reopens a confirmed row', () => {
    expect(canDisbursementTransition('none', 'paid_recorded')).toBe(false);
    expect(canDisbursementTransition('proposed', 'paid_recorded')).toBe(false);
    expect(canDisbursementTransition('approved', 'paid_recorded')).toBe(true);
    expect(canDisbursementTransition('paid_recorded', 'confirmed')).toBe(true);
    expect(isDisbursementTerminal('confirmed')).toBe(true);
    for (const to of DISBURSEMENT_STATUSES) {
      expect(canDisbursementTransition('confirmed', to)).toBe(false);
    }
  });

  it('allows withdrawal back to none before payment only', () => {
    expect(canDisbursementTransition('proposed', 'none')).toBe(true);
    expect(canDisbursementTransition('approved', 'none')).toBe(true);
    expect(canDisbursementTransition('paid_recorded', 'none')).toBe(false);
  });
});

describe('cross-axis invariants', () => {
  it('accepts a coherent state', () => {
    expect(
      crossAxisViolations({ status: 'approved', appeal: 'none', disbursement: 'proposed' }),
    ).toEqual([]);
    expect(
      isUnifiedStateValid({ status: 'closed', appeal: 'none', disbursement: 'confirmed' }),
    ).toBe(true);
    expect(
      isUnifiedStateValid({ status: 'rejected', appeal: 'open', disbursement: 'none' }),
    ).toBe(true);
  });

  it('an open appeal requires a rejected request', () => {
    const violations = crossAxisViolations({
      status: 'approved',
      appeal: 'open',
      disbursement: 'none',
    });
    expect(violations).toContain('APPEAL_REQUIRES_REJECTED');
  });

  it('a live disbursement requires approved, closed or suspended', () => {
    for (const status of ['approved', 'closed', 'suspended'] as const) {
      expect(
        crossAxisViolations({ status, appeal: 'none', disbursement: 'paid_recorded' }),
      ).toEqual([]);
    }
    for (const status of ['draft', 'submitted', 'under_review', 'rejected', 'withdrawn'] as const) {
      expect(
        crossAxisViolations({ status, appeal: 'none', disbursement: 'proposed' }),
      ).toContain('DISBURSEMENT_REQUIRES_APPROVED');
    }
  });

  it('reports malformed axis values instead of passing silently', () => {
    const violations = crossAxisViolations({
      status: 'approved',
      appeal: 'pending' as never,
      disbursement: 'disputed' as never,
    });
    expect(violations).toContain('INVALID_APPEAL_STATUS');
    expect(violations).toContain('INVALID_DISBURSEMENT_STATUS');
  });
});
