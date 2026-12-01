import {
  SMALL_NUMBER_THRESHOLD,
  suppressSmallNumber,
  type StatValue,
} from '@/features/home/stats-privacy';
import type { MetricAvailability, MetricDefinition } from './metrics-registry';

export interface MetricResult {
  readonly key: string;
  readonly definitionKey: string;
  readonly sourceKey: string;
  readonly availability: MetricAvailability;
  readonly count: StatValue | null;
  readonly unavailableReasonKey: string | null;
  readonly evaluatedAt: string;
}

/**
 * Reads the suppression threshold from system_settings.
 * PENDING_POLICY: falls back to the provisional shared threshold (D-9).
 */
export function resolveMinCount(settingsValue: unknown): number {
  if (typeof settingsValue !== 'object' || settingsValue === null) {
    return SMALL_NUMBER_THRESHOLD;
  }
  const raw = (settingsValue as Record<string, unknown>).statsMinCount;
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 1 || raw > 1000) {
    return SMALL_NUMBER_THRESHOLD;
  }
  return raw;
}

/**
 * `rawCount === null` means the metric has no source: it is reported as
 * unavailable with its reason, never as zero.
 */
export function buildMetricResult(
  definition: MetricDefinition,
  rawCount: number | null,
  evaluatedAt: string,
  threshold: number = SMALL_NUMBER_THRESHOLD,
): MetricResult {
  if (definition.unavailableReasonKey !== null || rawCount === null) {
    return Object.freeze({
      key: definition.key,
      definitionKey: definition.definitionKey,
      sourceKey: definition.sourceKey,
      availability: 'unavailable' as const,
      count: null,
      unavailableReasonKey:
        definition.unavailableReasonKey ?? 'learn:impact.unavailable.generic',
      evaluatedAt,
    });
  }
  const cell = suppressSmallNumber(rawCount, threshold);
  return Object.freeze({
    key: definition.key,
    definitionKey: definition.definitionKey,
    sourceKey: definition.sourceKey,
    availability: cell.kind === 'value' ? ('value' as const) : ('suppressed' as const),
    count: cell,
    unavailableReasonKey: null,
    evaluatedAt,
  });
}
