import type { BudgetLine } from '@/repositories/contracts/budget-plan';
import { applyScenario, compareScenario } from '../scenarios';
import { MAX_COMPARE, MIN_COMPARE, comparePlans } from '../compare';

const lines: readonly BudgetLine[] = [
  { id: 'a', category: 'housing', amount: 600000 },
  { id: 'b', category: 'gold', amount: 400000 },
];

describe('scenarios are pure', () => {
  it('applies a delta without mutating the original lines', () => {
    const result = applyScenario(lines, [{ lineId: 'b', amount: 250000 }]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.find((l) => l.id === 'b')?.amount).toBe(250000);
    }
    expect(lines.find((l) => l.id === 'b')?.amount).toBe(400000);
  });

  it('reports a signed difference for a cheaper scenario', () => {
    const result = compareScenario(lines, 250000, [{ lineId: 'b', amount: 250000 }]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.base.total).toBe(1000000);
    expect(result.value.scenario.total).toBe(850000);
    expect(result.value.difference).toBe(-150000);
    expect(result.value.scenario.remaining).toBe(600000);
  });

  it('rejects unknown lines and invalid amounts', () => {
    expect(applyScenario(lines, [{ lineId: 'nope', amount: 1 }]).ok).toBe(false);
    expect(applyScenario(lines, [{ lineId: 'a', amount: -1 }]).ok).toBe(false);
    expect(applyScenario(lines, [{ lineId: 'a', amount: 1.5 }]).ok).toBe(false);
  });
});

describe('side-by-side comparison', () => {
  const entries = [
    { planId: 'p1', name: 'Plan A', total: 1000000, saved: 250000 },
    { planId: 'p2', name: 'Plan B', total: 850000, saved: 250000 },
  ];

  it('compares two plans with an integer spread of 150,000', () => {
    const result = comparePlans(entries);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.spread).toBe(150000);
    expect(result.value.minTotal).toBe(850000);
    expect(result.value.maxTotal).toBe(1000000);
    expect(result.value.rows[1]?.versusFirst).toBe(-150000);
    expect(result.value.rows[0]?.remaining).toBe(750000);
  });

  it('accepts three plans and rejects one or four', () => {
    const three = [...entries, { planId: 'p3', name: 'Plan C', total: 900000, saved: 0 }];
    expect(comparePlans(three).ok).toBe(true);
    expect(comparePlans([entries[0]!]).ok).toBe(false);
    expect(
      comparePlans([...three, { planId: 'p4', name: 'Plan D', total: 1, saved: 0 }]).ok,
    ).toBe(false);
    expect(MIN_COMPARE).toBe(2);
    expect(MAX_COMPARE).toBe(3);
  });

  it('rejects unsafe amounts', () => {
    const bad = [{ ...entries[0]!, total: -1 }, entries[1]!];
    const result = comparePlans(bad);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.meta.code).toBe('INVALID_COMPARE_AMOUNT');
  });
});
