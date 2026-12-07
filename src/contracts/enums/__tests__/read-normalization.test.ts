import { LEGACY_APPLICATION_STATUSES, normalizeApplicationState } from '../legacy-application';
import { isUnifiedStateValid } from '../axes';

describe('normalizeApplicationState (read boundary)', () => {
  it('passes every unified status through unchanged', () => {
    const state = normalizeApplicationState('under_review');
    expect(state).toEqual({ status: 'under_review', appeal: 'none', disbursement: 'none' });
  });

  it('migrates all thirteen legacy values into valid unified states', () => {
    for (const legacy of LEGACY_APPLICATION_STATUSES) {
      const state = normalizeApplicationState(legacy);
      expect(state).not.toBeNull();
      if (state) expect(isUnifiedStateValid(state)).toBe(true);
    }
  });

  it('never downgrades an explicit axis value', () => {
    const state = normalizeApplicationState('closed', 'none', 'confirmed');
    expect(state?.disbursement).toBe('confirmed');
    const legacy = normalizeApplicationState('disbursed', 'none', 'confirmed');
    expect(legacy?.disbursement).toBe('confirmed');
  });

  it('returns null for an unknown value instead of guessing draft', () => {
    expect(normalizeApplicationState('received')).toBeNull();
    expect(normalizeApplicationState('')).toBeNull();
  });
});
