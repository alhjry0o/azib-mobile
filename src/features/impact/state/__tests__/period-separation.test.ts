import { bucketNoticeKey, canShowBucket, selectBucket } from '../demo-separation';
import { isWithinPeriod, resolvePeriod } from '../period';

describe('period filter', () => {
  it('accepts a valid inclusive range and rejects bad input', () => {
    const period = resolvePeriod('2026-01-01T00:00:00.000Z', '2026-06-01T00:00:00.000Z');
    expect(period.ok).toBe(true);
    expect(resolvePeriod(null, null).ok).toBe(true);
    expect(resolvePeriod('2026-01-01T00:00:00.000Z', null).ok).toBe(false);
    expect(resolvePeriod('nope', '2026-06-01T00:00:00.000Z').ok).toBe(false);
    expect(
      resolvePeriod('2026-06-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z').ok,
    ).toBe(false);
  });

  it('is inclusive on both ends and passes everything without a period', () => {
    const resolved = resolvePeriod('2026-01-01T00:00:00.000Z', '2026-06-01T00:00:00.000Z');
    if (!resolved.ok || !resolved.value) throw new Error('setup failed');
    expect(isWithinPeriod('2026-01-01T00:00:00.000Z', resolved.value)).toBe(true);
    expect(isWithinPeriod('2026-06-01T00:00:00.000Z', resolved.value)).toBe(true);
    expect(isWithinPeriod('2026-06-02T00:00:00.000Z', resolved.value)).toBe(false);
    expect(isWithinPeriod('anything', null)).toBe(true);
    expect(isWithinPeriod('nope', resolved.value)).toBe(false);
  });
});

describe('strict demo/real separation', () => {
  const rows = [
    { id: 'a', dataOrigin: 'demo' as const },
    { id: 'b', dataOrigin: 'real' as const },
  ];

  it('never mixes origins inside a bucket', () => {
    expect(selectBucket(rows, 'demo').map((r) => r.id)).toEqual(['a']);
    expect(selectBucket(rows, 'real').map((r) => r.id)).toEqual(['b']);
  });

  it('backend mode never shows the demo bucket', () => {
    expect(canShowBucket('backend', 'demo')).toBe(false);
    expect(canShowBucket('backend', 'real')).toBe(true);
    expect(canShowBucket('demo', 'demo')).toBe(true);
    expect(canShowBucket('demo', 'real')).toBe(true);
  });

  it('gives each bucket its own notice key', () => {
    expect(bucketNoticeKey('demo')).toBe('learn:impact.demoNotice');
    expect(bucketNoticeKey('real')).toBe('learn:impact.realNotice');
  });
});
