import type { InitiativeCommitment } from '@/repositories/contracts/initiative';
import {
  countActiveCommitments,
  hasNameDisplayConsent,
  isCommitmentActive,
  selectNameDisplayCandidates,
} from '../commitment';
import { CHARTER_CLAUSES, allClauseKeys, clauseLabelKey } from '../charter';

const NOW = new Date('2026-06-01T00:00:00.000Z');

function commitment(patch: Partial<InitiativeCommitment> = {}): InitiativeCommitment {
  return {
    id: 'c1',
    initiativeKey: 'marriage_facilitation',
    userId: 'u1',
    clauseKeys: [...CHARTER_CLAUSES],
    consentedAt: '2026-05-01T00:00:00.000Z',
    withdrawnAt: null,
    nameDisplayConsent: false,
    nameDisplayConsentedAt: null,
    nameDisplayWithdrawnAt: null,
    createdAt: '2026-05-01T00:00:00.000Z',
    updatedAt: '2026-05-01T00:00:00.000Z',
    dataOrigin: 'demo',
    ...patch,
  };
}

describe('charter commitment', () => {
  it('exposes exactly four clauses as i18n keys', () => {
    expect(CHARTER_CLAUSES.length).toBe(4);
    expect(allClauseKeys().every((key) => key.startsWith('learn:charter.clauses.'))).toBe(true);
    expect(clauseLabelKey('affordable_ceremony')).toBe(
      'learn:charter.clauses.affordable_ceremony',
    );
  });

  it('treats withdrawal as inactive and bad withdrawal data as withdrawn', () => {
    expect(isCommitmentActive(commitment(), NOW)).toBe(true);
    expect(isCommitmentActive(commitment({ withdrawnAt: '2026-05-20T00:00:00.000Z' }), NOW)).toBe(
      false,
    );
    expect(isCommitmentActive(commitment({ withdrawnAt: 'nope' }), NOW)).toBe(false);
  });

  it('requires a separate, active name-display consent', () => {
    expect(hasNameDisplayConsent(commitment(), NOW)).toBe(false);
    const granted = commitment({
      nameDisplayConsent: true,
      nameDisplayConsentedAt: '2026-05-10T00:00:00.000Z',
    });
    expect(hasNameDisplayConsent(granted, NOW)).toBe(true);
    expect(
      hasNameDisplayConsent(
        { ...granted, nameDisplayWithdrawnAt: '2026-05-20T00:00:00.000Z' },
        NOW,
      ),
    ).toBe(false);
    expect(
      hasNameDisplayConsent({ ...granted, withdrawnAt: '2026-05-20T00:00:00.000Z' }, NOW),
    ).toBe(false);
    expect(hasNameDisplayConsent({ ...granted, nameDisplayConsentedAt: null }, NOW)).toBe(false);
  });

  it('suppresses a small total and reveals it at the threshold', () => {
    const few = [commitment(), commitment({ id: 'c2', userId: 'u2' })];
    expect(countActiveCommitments(few, 10, NOW).kind).toBe('suppressed');
    const many = Array.from({ length: 10 }, (_, i) =>
      commitment({ id: `c${i}`, userId: `u${i}` }),
    );
    const cell = countActiveCommitments(many, 10, NOW);
    expect(cell.kind).toBe('value');
    if (cell.kind === 'value') expect(cell.value).toBe(10);
  });

  it('never counts withdrawn commitments in the total', () => {
    const rows = Array.from({ length: 10 }, (_, i) =>
      commitment({ id: `c${i}`, userId: `u${i}`, withdrawnAt: '2026-05-20T00:00:00.000Z' }),
    );
    expect(countActiveCommitments(rows, 1, NOW).kind).toBe('suppressed');
  });

  it('returns name candidates without temporal ordering', () => {
    const rows = [
      commitment({
        id: 'c2',
        userId: 'zeta',
        nameDisplayConsent: true,
        nameDisplayConsentedAt: '2026-05-01T00:00:00.000Z',
      }),
      commitment({
        id: 'c1',
        userId: 'alpha',
        nameDisplayConsent: true,
        nameDisplayConsentedAt: '2026-05-20T00:00:00.000Z',
      }),
    ];
    expect(selectNameDisplayCandidates(rows, NOW)).toEqual(['alpha', 'zeta']);
  });
});
