import type { Application } from '@/repositories/contracts/application';
import type { Job } from '@/repositories/contracts/job';
import { computePlatformImpact } from '../platform-impact-service';

const AT = '2026-06-01T00:00:00.000Z';

function application(id: string, status: string, origin: 'demo' | 'real'): Application {
  return {
    id,
    applicantId: 'a1',
    programId: 'p1',
    status,
    requestedAmount: 1000,
    currency: 'YER',
    notes: null,
    reviewerNote: null,
    createdAt: AT,
    updatedAt: AT,
    dataOrigin: origin,
  } as unknown as Application;
}

function job(id: string, status: 'open' | 'draft', origin: 'demo' | 'real'): Job {
  return {
    id,
    titleKey: 'jobs:customJob',
    status,
    createdAt: AT,
    updatedAt: AT,
    dataOrigin: origin,
  } as unknown as Job;
}

const base = {
  weddings: [],
  offers: [],
  volunteers: [],
  soukItems: [],
  donations: [],
  disbursements: [],
  verifiedPartnerIds: [],
  period: null,
  evaluatedAt: AT,
  threshold: 1,
};

describe('platform impact delegates and separates', () => {
  it('counts review stages, and completed only with a confirmed receipt', () => {
    const report = computePlatformImpact({
      ...base,
      mode: 'demo',
      bucket: 'demo',
      applications: [
        application('a1', 'in_review', 'demo'),
        application('a2', 'reviewing', 'demo'),
        application('a3', 'info_requested', 'demo'),
        application('a4', 'completed', 'demo'),
        application('a5', 'disbursed', 'demo'),
      ],
      jobs: [],
    });
    const inReview = report.metrics.find((m) => m.key === 'assistanceInReview');
    const completed = report.metrics.find((m) => m.key === 'assistanceCompleted');
    expect(inReview?.count?.kind).toBe('value');
    if (inReview?.count?.kind === 'value') expect(inReview.count.value).toBe(3);
    
    // 'disbursed' migrates to closed + paid_recorded (no receipt evidence),
    // so it is NOT a completed case. Only 'completed' migrates to confirmed.
    if (completed?.count?.kind === 'value') expect(completed.count.value).toBe(1);
  });

  it('never mixes real rows into the demo bucket', () => {
    const report = computePlatformImpact({
      ...base,
      mode: 'demo',
      bucket: 'demo',
      applications: [],
      jobs: [job('j1', 'open', 'demo'), job('j2', 'open', 'real')],
    });
    const openJobs = report.metrics.find((m) => m.key === 'openJobs');
    if (openJobs?.count?.kind === 'value') expect(openJobs.count.value).toBe(1);
  });

  it('shows nothing from the demo bucket in backend mode', () => {
    const report = computePlatformImpact({
      ...base,
      mode: 'backend',
      bucket: 'demo',
      applications: [application('a1', 'completed', 'demo')],
      jobs: [job('j1', 'open', 'demo')],
    });
    expect(report.shown).toBe(false);
    expect(report.metrics).toEqual([]);
    expect(report.noticeKey).toBe('learn:impact.backendNoDemo');
  });

  it('delegates the three financial metrics instead of rebuilding them', () => {
    const report = computePlatformImpact({
      ...base,
      mode: 'demo',
      bucket: 'demo',
      applications: [],
      jobs: [],
    });
    expect(report.financial.metrics.map((m) => m.key)).toEqual([
      'verifiedDonations',
      'confirmedDisbursements',
      'assistedCases',
    ]);
    expect(report.financial.hasRealData).toBe(false);
    // hasRealData=false must NOT hide the demo bucket.
    expect(report.shown).toBe(true);
  });

  it('reports the verified discount value as unavailable, never zero', () => {
    const report = computePlatformImpact({
      ...base,
      mode: 'demo',
      bucket: 'demo',
      applications: [],
      jobs: [],
    });
    const metric = report.metrics.find((m) => m.key === 'verifiedDiscountValue');
    expect(metric?.availability).toBe('unavailable');
    expect(metric?.count).toBeNull();
  });
});
