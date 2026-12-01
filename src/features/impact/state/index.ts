export type { MetricAvailability, MetricDefinition } from './metrics-registry';
export { PLATFORM_METRICS, metricDefinition } from './metrics-registry';
export type { MetricResult } from './aggregation';
export { buildMetricResult, resolveMinCount } from './aggregation';
export type { ImpactPeriod } from './period';
export { isWithinPeriod, resolvePeriod } from './period';
export type { ImpactBucket, ImpactMode, OriginRow } from './demo-separation';
export { bucketNoticeKey, canShowBucket, selectBucket } from './demo-separation';
