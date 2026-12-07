// Community statistics with small-number suppression (D-2) and strict
// demo/real separation (D-6). Amounts are suppressed together with counts:
// a total over a tiny group would reveal that group.
// M2.3: the PURE suppression primitives live in src/contracts/privacy and are
// re-exported here. The entity-aware aggregation stays in this feature because
// it imports repository types, which the contracts boundary forbids.
import type { Disbursement } from '@/repositories/contracts/disbursement';
import type { Donation } from '@/repositories/contracts/donation';
import {
  SMALL_NUMBER_THRESHOLD,
  buildStatCell,
  suppressSmallNumber,
  type StatCell,
  type StatValue,
} from '@/contracts/privacy/suppression';

export { SMALL_NUMBER_THRESHOLD, buildStatCell, suppressSmallNumber };
export type { StatCell, StatValue };

export interface OriginRecord {
  readonly dataOrigin: 'demo' | 'real';
}

function sumAmounts(rows: readonly { readonly amount: number }[]): number {
  let sum = 0;
  for (const row of rows) {
    if (Number.isFinite(row.amount)) sum += row.amount;
  }
  return sum;
}

export interface CommunityStatsBucket {
  readonly donations: StatCell;
  readonly disbursements: StatCell;
  readonly beneficiaries: StatValue;
  /** Confirmed records only — used to decide empty vs ready. */
  readonly recordCount: number;
}

export interface CommunityStats {
  readonly demo: CommunityStatsBucket;
  readonly real: CommunityStatsBucket;
}

export interface CommunityStatsInput {
  readonly donations: readonly Donation[];
  readonly disbursements: readonly Disbursement[];
  readonly beneficiaries: readonly OriginRecord[];
  readonly threshold?: number;
}

function buildBucket(
  donations: readonly Donation[],
  disbursements: readonly Disbursement[],
  beneficiaryCount: number,
  threshold: number,
): CommunityStatsBucket {
  const confirmedDonations = donations.filter((row) => row.status === 'confirmed');
  const confirmedDisbursements = disbursements.filter((row) => row.status === 'confirmed');
  return {
    donations: buildStatCell(
      confirmedDonations.length,
      sumAmounts(confirmedDonations),
      threshold,
    ),
    disbursements: buildStatCell(
      confirmedDisbursements.length,
      sumAmounts(confirmedDisbursements),
      threshold,
    ),
    beneficiaries: suppressSmallNumber(beneficiaryCount, threshold),
    recordCount: confirmedDonations.length + confirmedDisbursements.length + beneficiaryCount,
  };
}

export function computeCommunityStats(input: CommunityStatsInput): CommunityStats {
  const threshold = input.threshold ?? SMALL_NUMBER_THRESHOLD;
  const demoDonations = input.donations.filter((row) => row.dataOrigin === 'demo');
  const realDonations = input.donations.filter((row) => row.dataOrigin === 'real');
  const demoDisbursements = input.disbursements.filter((row) => row.dataOrigin === 'demo');
  const realDisbursements = input.disbursements.filter((row) => row.dataOrigin === 'real');
  const demoBeneficiaries = input.beneficiaries.filter((row) => row.dataOrigin === 'demo');
  const realBeneficiaries = input.beneficiaries.filter((row) => row.dataOrigin === 'real');
  return {
    demo: buildBucket(demoDonations, demoDisbursements, demoBeneficiaries.length, threshold),
    real: buildBucket(realDonations, realDisbursements, realBeneficiaries.length, threshold),
  };
}

/** Total records seen (any status/origin) — drives the honest empty state. */
export function totalRecordCount(input: CommunityStatsInput): number {
  return input.donations.length + input.disbursements.length + input.beneficiaries.length;
}
