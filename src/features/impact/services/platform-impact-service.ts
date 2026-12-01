// Platform-wide impact. The three FINANCIAL metrics are DELEGATED to the
// existing computeImpactReport (rule 7 — no second implementation).
// hasRealData from that report is NOT used as a gate for the demo bucket:
// the two buckets are independent (D-10).
import { SMALL_NUMBER_THRESHOLD } from '@/features/home/stats-privacy';
import {
  computeImpactReport,
  type ImpactReport,
} from '@/features/finance/services/impact-service';
import type { Application } from '@/repositories/contracts/application';
import type { Disbursement } from '@/repositories/contracts/disbursement';
import type { Donation } from '@/repositories/contracts/donation';
import type { Job } from '@/repositories/contracts/job';
import type { Offer } from '@/repositories/contracts/offer';
import type { SoukItem } from '@/repositories/contracts/souk';
import type { Volunteer } from '@/repositories/contracts/volunteer';
import type { Wedding } from '@/repositories/contracts/wedding';
import { buildMetricResult, type MetricResult } from '../state/aggregation';
import {
  bucketNoticeKey,
  canShowBucket,
  selectBucket,
  type ImpactBucket,
  type ImpactMode,
} from '../state/demo-separation';
import { PLATFORM_METRICS } from '../state/metrics-registry';
import { isWithinPeriod, type ImpactPeriod } from '../state/period';

// Plain string sets: they do not depend on an unverified status union.
// 'reviewing' is the legacy P03 alias of 'in_review' and is counted too.
const COMPLETED_STATUSES: readonly string[] = ['completed', 'disbursed'];
const IN_REVIEW_STATUSES: readonly string[] = [
  'in_review',
  'reviewing',
  'info_requested',
  'appealed',
];
const WEDDING_COUNTED_STATUSES: readonly string[] = ['agreed', 'completed', 'closed'];
const HANDED_OVER_STATUSES: readonly string[] = ['handed_over', 'claimed'];

export interface PlatformImpactInput {
  readonly mode: ImpactMode;
  readonly bucket: ImpactBucket;
  readonly applications: readonly Application[];
  readonly weddings: readonly Wedding[];
  readonly offers: readonly Offer[];
  readonly volunteers: readonly Volunteer[];
  readonly jobs: readonly Job[];
  readonly soukItems: readonly SoukItem[];
  readonly donations: readonly Donation[];
  readonly disbursements: readonly Disbursement[];
  /** Partner ids with a LIVE verification record (badge from the record only). */
  readonly verifiedPartnerIds: readonly string[];
  readonly period: ImpactPeriod | null;
  readonly evaluatedAt: string;
  readonly threshold?: number;
}

export interface PlatformImpactReport {
  readonly shown: boolean;
  readonly bucket: ImpactBucket;
  readonly noticeKey: string;
  readonly threshold: number;
  readonly evaluatedAt: string;
  readonly metrics: readonly MetricResult[];
  /** Delegated financial report — real+verified only, by its own contract. */
  readonly financial: ImpactReport;
}

function inPeriod<T extends { readonly createdAt: string }>(
  rows: readonly T[],
  period: ImpactPeriod | null,
): readonly T[] {
  return rows.filter((row) => isWithinPeriod(row.createdAt, period));
}

export function computePlatformImpact(input: PlatformImpactInput): PlatformImpactReport {
  const threshold = input.threshold ?? SMALL_NUMBER_THRESHOLD;
  const financial = computeImpactReport({
    donations: input.donations,
    disbursements: input.disbursements,
    threshold,
  });

  if (!canShowBucket(input.mode, input.bucket)) {
    return Object.freeze({
      shown: false,
      bucket: input.bucket,
      noticeKey: 'learn:impact.backendNoDemo',
      threshold,
      evaluatedAt: input.evaluatedAt,
      metrics: Object.freeze([]),
      financial,
    });
  }

  const applications = inPeriod(selectBucket(input.applications, input.bucket), input.period);
  const weddings = inPeriod(selectBucket(input.weddings, input.bucket), input.period);
  const offers = inPeriod(selectBucket(input.offers, input.bucket), input.period);
  const volunteers = inPeriod(selectBucket(input.volunteers, input.bucket), input.period);
  const jobs = inPeriod(selectBucket(input.jobs, input.bucket), input.period);
  const soukItems = inPeriod(selectBucket(input.soukItems, input.bucket), input.period);

  const counts: Readonly<Record<string, number | null>> = {
    assistanceCompleted: applications.filter((a) => COMPLETED_STATUSES.includes(a.status)).length,
    assistanceInReview: applications.filter((a) => IN_REVIEW_STATUSES.includes(a.status)).length,
    groupWeddings: weddings.filter((w) => WEDDING_COUNTED_STATUSES.includes(w.status)).length,
    verifiedPartners: input.verifiedPartnerIds.length,
    activeOffers: offers.filter((o) => o.status === 'active').length,
    verifiedDiscountValue: null,
    activeVolunteers: volunteers.filter((v) => v.status === 'active').length,
    openJobs: jobs.filter((j) => j.status === 'open').length,
    inKindHandedOver: soukItems.filter((s) => HANDED_OVER_STATUSES.includes(s.status)).length,
  };

  const metrics = PLATFORM_METRICS.map((definition) =>
    buildMetricResult(
      definition,
      counts[definition.key] ?? null,
      input.evaluatedAt,
      threshold,
    ),
  );

  return Object.freeze({
    shown: true,
    bucket: input.bucket,
    noticeKey: bucketNoticeKey(input.bucket),
    threshold,
    evaluatedAt: input.evaluatedAt,
    metrics: Object.freeze(metrics),
    financial,
  });
}
