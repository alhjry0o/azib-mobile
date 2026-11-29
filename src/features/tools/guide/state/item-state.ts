import type { ChecklistItemState } from '@/repositories/contracts/checklist';

/** Declared cycle order — deterministic and unit-testable. */
export const ITEM_STATE_ORDER: readonly ChecklistItemState[] = Object.freeze([
  'needed',
  'purchased',
  'available',
  'optional',
] as const);

export const CHECKLIST_ITEM_STATES = ITEM_STATE_ORDER;

export function isChecklistItemState(value: string): value is ChecklistItemState {
  return (ITEM_STATE_ORDER as readonly string[]).includes(value);
}

export function nextItemState(current: ChecklistItemState): ChecklistItemState {
  const index = ITEM_STATE_ORDER.indexOf(current);
  const nextIndex = (index + 1) % ITEM_STATE_ORDER.length;
  return ITEM_STATE_ORDER[nextIndex] ?? 'needed';
}

/** `optional` items are excluded from progress entirely (D-8). */
export function countsTowardProgress(state: ChecklistItemState): boolean {
  return state !== 'optional';
}

export function isDone(state: ChecklistItemState): boolean {
  return state === 'purchased' || state === 'available';
}

export function itemStateLabelKey(state: ChecklistItemState): string {
  return `tools:guide.itemState.${state}`;
}
