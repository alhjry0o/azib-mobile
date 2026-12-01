// The single central definitions file (HRD P15 §8). Every metric states its
// definition key, its source key, and — when unavailable — the honest reason.
export type MetricAvailability = 'value' | 'suppressed' | 'unavailable';

export interface MetricDefinition {
  readonly key: string;
  readonly definitionKey: string;
  readonly sourceKey: string;
  /** Set only when no trustworthy source exists yet. */
  readonly unavailableReasonKey: string | null;
}

export const PLATFORM_METRICS: readonly MetricDefinition[] = Object.freeze([
  Object.freeze({
    key: 'assistanceCompleted',
    definitionKey: 'learn:impact.definitions.assistanceCompleted',
    sourceKey: 'learn:impact.sources.applications',
    unavailableReasonKey: null,
  }),
  Object.freeze({
    key: 'assistanceInReview',
    definitionKey: 'learn:impact.definitions.assistanceInReview',
    sourceKey: 'learn:impact.sources.applications',
    unavailableReasonKey: null,
  }),
  Object.freeze({
    key: 'groupWeddings',
    definitionKey: 'learn:impact.definitions.groupWeddings',
    sourceKey: 'learn:impact.sources.weddings',
    unavailableReasonKey: null,
  }),
  Object.freeze({
    key: 'verifiedPartners',
    definitionKey: 'learn:impact.definitions.verifiedPartners',
    sourceKey: 'learn:impact.sources.partnerVerifications',
    unavailableReasonKey: null,
  }),
  Object.freeze({
    key: 'activeOffers',
    definitionKey: 'learn:impact.definitions.activeOffers',
    sourceKey: 'learn:impact.sources.offers',
    unavailableReasonKey: null,
  }),
  Object.freeze({
    key: 'verifiedDiscountValue',
    definitionKey: 'learn:impact.definitions.verifiedDiscountValue',
    sourceKey: 'learn:impact.sources.none',
    // No verified monetary value exists on Offer (only discountPercent).
    // Honest "unavailable" — never a zero and never an invented number (#71).
    unavailableReasonKey: 'learn:impact.unavailable.verifiedDiscountValue',
  }),
  Object.freeze({
    key: 'activeVolunteers',
    definitionKey: 'learn:impact.definitions.activeVolunteers',
    sourceKey: 'learn:impact.sources.volunteers',
    unavailableReasonKey: null,
  }),
  Object.freeze({
    key: 'openJobs',
    definitionKey: 'learn:impact.definitions.openJobs',
    sourceKey: 'learn:impact.sources.jobs',
    unavailableReasonKey: null,
  }),
  Object.freeze({
    key: 'inKindHandedOver',
    definitionKey: 'learn:impact.definitions.inKindHandedOver',
    sourceKey: 'learn:impact.sources.souk',
    unavailableReasonKey: null,
  }),
] as const);

export function metricDefinition(key: string): MetricDefinition | null {
  return PLATFORM_METRICS.find((metric) => metric.key === key) ?? null;
}
