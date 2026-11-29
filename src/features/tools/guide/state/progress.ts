import type { ChecklistItem } from '@/repositories/contracts/checklist';
import { countsTowardProgress, isDone } from './item-state';

export interface ProgressResult {
  readonly done: number;
  /** Excludes `optional` items. */
  readonly denominator: number;
  /** Integer percent; 0 when the denominator is 0 (no division by zero). */
  readonly percent: number;
}

export function computeProgress(items: readonly ChecklistItem[]): ProgressResult {
  let done = 0;
  let denominator = 0;
  for (const item of items) {
    if (!countsTowardProgress(item.state)) continue;
    denominator += 1;
    if (isDone(item.state)) done += 1;
  }
  const percent = denominator > 0 ? Math.min(100, Math.round((done / denominator) * 100)) : 0;
  return Object.freeze({ done, denominator, percent });
}
