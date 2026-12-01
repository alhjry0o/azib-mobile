import type { DataOrigin } from '@/repositories/types';

export type ImpactBucket = 'demo' | 'real';
export type ImpactMode = 'demo' | 'backend';

export interface OriginRow {
  readonly dataOrigin: DataOrigin;
}

/** Strict separation: a bucket never mixes origins. */
export function selectBucket<T extends OriginRow>(
  rows: readonly T[],
  bucket: ImpactBucket,
): readonly T[] {
  return rows.filter((row) => row.dataOrigin === bucket);
}

/**
 * Backend mode NEVER displays demo numbers — not even labelled.
 * Demo mode may display the demo bucket (labelled) and the real bucket.
 */
export function canShowBucket(mode: ImpactMode, bucket: ImpactBucket): boolean {
  if (mode === 'backend') return bucket === 'real';
  return true;
}

export function bucketNoticeKey(bucket: ImpactBucket): string {
  return bucket === 'demo' ? 'learn:impact.demoNotice' : 'learn:impact.realNotice';
}
