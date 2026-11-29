import type { BudgetLine } from '@/repositories/contracts/budget-plan';
import { computeTotals, isSafeAmount, makeCustomLine } from '../engine';
import { PLAN_CATEGORIES, planCategoryLabelKey } from '../categories';

function line(id: string, amount: number, category: BudgetLine['category'] = 'housing'): BudgetLine {
  return { id, category, labelKey: 'tools:budget.categories.housing', amount };
}

describe('budget engine (table-driven)', () => {
  it('computes the basic case: 1,000,000 total, 250,000 saved', () => {
    const result = computeTotals([line('a', 600000), line('b', 400000)], 250000);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.total).toBe(1000000);
    expect(result.value.remaining).toBe(750000);
    expect(result.value.savedPercent).toBe(25);
  });

  it('never returns a negative remaining when saved exceeds total', () => {
    const result = computeTotals([line('a', 500000)], 600000);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.remaining).toBe(0);
      expect(result.value.savedPercent).toBe(100);
    }
  });

  it('handles zeros without dividing by zero', () => {
    const result = computeTotals([], 0);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.total).toBe(0);
      expect(result.value.remaining).toBe(0);
      expect(result.value.savedPercent).toBe(0);
    }
  });

  it('sums three 100,000 lines plus a 25,000 custom line', () => {
    const custom = makeCustomLine('c', 'Extra tailoring', 25000);
    expect(custom.ok).toBe(true);
    if (!custom.ok) return;
    const result = computeTotals(
      [line('a', 100000), line('b', 100000), line('d', 100000), custom.value],
      0,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.total).toBe(325000);
      expect(result.value.byCategory.extra).toBe(25000);
      expect(result.value.byCategory.housing).toBe(300000);
    }
  });

  it('rejects floats, negatives and unsafe magnitudes', () => {
    expect(computeTotals([line('a', 10.5)], 0).ok).toBe(false);
    expect(computeTotals([line('a', -1)], 0).ok).toBe(false);
    expect(computeTotals([line('a', 1)], -1).ok).toBe(false);
    expect(computeTotals([line('a', Number.MAX_SAFE_INTEGER + 2)], 0).ok).toBe(false);
    expect(isSafeAmount(1e20)).toBe(false);
    expect(isSafeAmount(0)).toBe(true);
  });

  it('rejects a total that overflows the safe integer range', () => {
    const result = computeTotals(
      [line('a', Number.MAX_SAFE_INTEGER), line('b', Number.MAX_SAFE_INTEGER)],
      0,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.meta.code).toBe('TOTAL_OVERFLOW');
  });

  it('rejects an empty custom label and exposes exactly ten categories', () => {
    expect(makeCustomLine('c', '   ', 100).ok).toBe(false);
    expect(PLAN_CATEGORIES.length).toBe(10);
    expect(planCategoryLabelKey('gold')).toBe('tools:budget.categories.gold');
    expect(planCategoryLabelKey('unknown')).toBe('tools:budget.categories.extra');
  });
});
