import { deriveDisbursementAxis, projectDisbursementRow } from '../disbursement-axis';
import type { FinanceDisbursementStatus } from '../index';

describe('projectDisbursementRow', () => {
  it('ignores rejected rows entirely', () => {
    expect(projectDisbursementRow('rejected')).toBeNull();
  });

  it('projects a dispute back to approved (lossy, declared)', () => {
    expect(projectDisbursementRow('disputed')).toBe('approved');
  });

  it('maps the legacy pending alias and every live stage', () => {
    expect(projectDisbursementRow('pending')).toBe('proposed');
    expect(projectDisbursementRow('proposed')).toBe('proposed');
    expect(projectDisbursementRow('approved')).toBe('approved');
    expect(projectDisbursementRow('paid_recorded')).toBe('paid_recorded');
    expect(projectDisbursementRow('confirmed')).toBe('confirmed');
  });
});

describe('deriveDisbursementAxis', () => {
  const row = (status: FinanceDisbursementStatus) => ({ status });

  it('returns none for no rows and for rejected-only rows', () => {
    expect(deriveDisbursementAxis([])).toBe('none');
    expect(deriveDisbursementAxis([row('rejected'), row('rejected')])).toBe('none');
  });

  it('never claims confirmation while any live row is unconfirmed', () => {
    expect(deriveDisbursementAxis([row('confirmed'), row('proposed')])).toBe('proposed');
    expect(deriveDisbursementAxis([row('confirmed'), row('paid_recorded')])).toBe(
      'paid_recorded',
    );
    expect(deriveDisbursementAxis([row('confirmed'), row('confirmed')])).toBe('confirmed');
  });

  it('ignores rejected rows when deriving from the rest', () => {
    expect(deriveDisbursementAxis([row('rejected'), row('confirmed')])).toBe('confirmed');
  });

  it('a dispute lowers the axis instead of claiming a settled payment', () => {
    expect(deriveDisbursementAxis([row('confirmed'), row('disputed')])).toBe('approved');
  });
});
