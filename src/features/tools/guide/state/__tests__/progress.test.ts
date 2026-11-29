import type { ChecklistItem, ChecklistItemState } from '@/repositories/contracts/checklist';
import { computeProgress } from '../progress';
import {
  ITEM_STATE_ORDER,
  countsTowardProgress,
  isChecklistItemState,
  isDone,
  itemStateLabelKey,
  nextItemState,
} from '../item-state';

function item(id: string, state: ChecklistItemState): ChecklistItem {
  return { id, labelKey: 'tools:guide.items.ess.transport', state };
}

describe('item state cycle', () => {
  it('declares four states and cycles deterministically', () => {
    expect(ITEM_STATE_ORDER.length).toBe(4);
    expect(nextItemState('needed')).toBe('purchased');
    expect(nextItemState('purchased')).toBe('available');
    expect(nextItemState('available')).toBe('optional');
    expect(nextItemState('optional')).toBe('needed');
    expect(isChecklistItemState('needed')).toBe(true);
    expect(isChecklistItemState('bought')).toBe(false);
  });

  it('marks done states and excludes optional from progress', () => {
    expect(isDone('purchased')).toBe(true);
    expect(isDone('available')).toBe(true);
    expect(isDone('needed')).toBe(false);
    expect(countsTowardProgress('optional')).toBe(false);
    expect(countsTowardProgress('needed')).toBe(true);
    expect(itemStateLabelKey('optional')).toBe('tools:guide.itemState.optional');
  });
});

describe('progress ring (table-driven)', () => {
  it('excludes optional items: 10 items, 2 optional, 5 done → 63%', () => {
    const items = [
      item('1', 'purchased'),
      item('2', 'purchased'),
      item('3', 'purchased'),
      item('4', 'available'),
      item('5', 'available'),
      item('6', 'needed'),
      item('7', 'needed'),
      item('8', 'needed'),
      item('9', 'optional'),
      item('10', 'optional'),
    ];
    const result = computeProgress(items);
    expect(result.denominator).toBe(8);
    expect(result.done).toBe(5);
    expect(result.percent).toBe(63);
  });

  it('returns 0% for an empty list without dividing by zero', () => {
    const result = computeProgress([]);
    expect(result.denominator).toBe(0);
    expect(result.done).toBe(0);
    expect(result.percent).toBe(0);
  });

  it('returns 0% when every item is optional', () => {
    const result = computeProgress([item('1', 'optional'), item('2', 'optional')]);
    expect(result.denominator).toBe(0);
    expect(result.percent).toBe(0);
  });

  it('reaches exactly 100% when all counted items are done', () => {
    const result = computeProgress([item('1', 'purchased'), item('2', 'available')]);
    expect(result.percent).toBe(100);
  });

  it('never exceeds 100% even if an optional item is purchased', () => {
    const result = computeProgress([item('1', 'purchased'), item('2', 'optional')]);
    expect(result.denominator).toBe(1);
    expect(result.done).toBe(1);
    expect(result.percent).toBe(100);
  });
});
