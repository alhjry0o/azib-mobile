import { PLATFORM_METRICS, metricDefinition } from '../metrics-registry';
import { buildMetricResult } from '../aggregation';

const AT = '2026-06-01T00:00:00.000Z';

describe('metric registry', () => {
  it('declares nine metrics, each with a definition and a source', () => {
    expect(PLATFORM_METRICS.length).toBe(9);
    for (const metric of PLATFORM_METRICS) {
      expect(metric.definitionKey.startsWith('learn:impact.definitions.')).toBe(true);
      expect(metric.sourceKey.startsWith('learn:impact.sources.')).toBe(true);
    }
    expect(metricDefinition('openJobs')?.key).toBe('openJobs');
    expect(metricDefinition('nope')).toBeNull();
  });

  it('marks the verified discount value unavailable with a reason', () => {
    const definition = metricDefinition('verifiedDiscountValue');
    expect(definition?.unavailableReasonKey).toBe(
      'learn:impact.unavailable.verifiedDiscountValue',
    );
  });
});

describe('suppression happens in the domain', () => {
  const definition = metricDefinition('openJobs')!;

  it('suppresses below the threshold and reveals at it', () => {
    expect(buildMetricResult(definition, 9, AT, 10).availability).toBe('suppressed');
    const at = buildMetricResult(definition, 10, AT, 10);
    expect(at.availability).toBe('value');
    if (at.count?.kind === 'value') expect(at.count.value).toBe(10);
  });

  it('reports zero as suppressed, never as an achievement', () => {
    expect(buildMetricResult(definition, 0, AT, 10).availability).toBe('suppressed');
  });

  it('reports unavailable instead of zero when there is no source', () => {
    const result = buildMetricResult(metricDefinition('verifiedDiscountValue')!, null, AT, 10);
    expect(result.availability).toBe('unavailable');
    expect(result.count).toBeNull();
    expect(result.unavailableReasonKey).toBe('learn:impact.unavailable.verifiedDiscountValue');
  });

  it('carries the evaluation timestamp on every result', () => {
    expect(buildMetricResult(definition, 10, AT, 10).evaluatedAt).toBe(AT);
  });
});
