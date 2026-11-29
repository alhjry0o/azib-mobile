import { calendarMonthsBetween, computeSavingsPlan } from '../savings';

const NOW = '2026-06-01T00:00:00.000Z';

describe('savings plan (table-driven)', () => {
  it('divides evenly over 12 months: 750,000 → 62,500', () => {
    const result = computeSavingsPlan({
      remaining: 750000,
      targetDate: '2027-06-01T00:00:00.000Z',
      nowIso: NOW,
    });
    expect(result.ok).toBe(true);
    if (!result.ok || !result.value) return;
    expect(result.value.months).toBe(12);
    expect(result.value.monthly).toBe(62500);
    expect(result.value.reachesGoal).toBe(true);
  });

  it('rounds UP so the goal is never under-funded: 750,000 / 7 → 107,143', () => {
    const result = computeSavingsPlan({
      remaining: 750000,
      targetDate: '2027-01-01T00:00:00.000Z',
      nowIso: NOW,
    });
    expect(result.ok).toBe(true);
    if (!result.ok || !result.value) return;
    expect(result.value.months).toBe(7);
    expect(result.value.monthly).toBe(107143);
    expect(result.value.monthly * result.value.months).toBe(750001);
    expect(result.value.reachesGoal).toBe(true);
  });

  it('floors months at 1 for a past target', () => {
    const result = computeSavingsPlan({
      remaining: 750000,
      targetDate: '2026-05-01T00:00:00.000Z',
      nowIso: NOW,
    });
    expect(result.ok).toBe(true);
    if (result.ok && result.value) {
      expect(result.value.months).toBe(1);
      expect(result.value.monthly).toBe(750000);
    }
  });

  it('returns zero monthly when nothing remains', () => {
    const result = computeSavingsPlan({
      remaining: 0,
      targetDate: '2027-06-01T00:00:00.000Z',
      nowIso: NOW,
    });
    expect(result.ok).toBe(true);
    if (result.ok && result.value) expect(result.value.monthly).toBe(0);
  });

  it('handles large amounts: 1,000,000,000 / 3 → 333,333,334', () => {
    const result = computeSavingsPlan({
      remaining: 1000000000,
      targetDate: '2026-09-01T00:00:00.000Z',
      nowIso: NOW,
    });
    expect(result.ok).toBe(true);
    if (result.ok && result.value) expect(result.value.monthly).toBe(333333334);
  });

  it('divides 999,999,999 / 3 exactly', () => {
    const result = computeSavingsPlan({
      remaining: 999999999,
      targetDate: '2026-09-01T00:00:00.000Z',
      nowIso: NOW,
    });
    expect(result.ok).toBe(true);
    if (result.ok && result.value) expect(result.value.monthly).toBe(333333333);
  });

  it('returns null without a target and rejects invalid input', () => {
    const none = computeSavingsPlan({ remaining: 100, targetDate: null, nowIso: NOW });
    expect(none.ok).toBe(true);
    if (none.ok) expect(none.value).toBeNull();
    expect(computeSavingsPlan({ remaining: -1, targetDate: null, nowIso: NOW }).ok).toBe(false);
    expect(
      computeSavingsPlan({ remaining: 100, targetDate: 'nope', nowIso: NOW }).ok,
    ).toBe(false);
  });

  it('computes calendar months in UTC and rejects unparseable dates', () => {
    expect(calendarMonthsBetween(NOW, '2027-06-01T00:00:00.000Z')).toBe(12);
    expect(calendarMonthsBetween(NOW, '2026-06-20T00:00:00.000Z')).toBe(1);
    expect(calendarMonthsBetween('nope', NOW)).toBeNull();
  });
});
