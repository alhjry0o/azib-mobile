import {
  SMALL_NUMBER_THRESHOLD,
  suppressSmallNumber,
  type StatValue,
} from '@/features/home/stats-privacy';
import type { InitiativeCommitment } from '@/repositories/contracts/initiative';

export function isCommitmentActive(
  commitment: InitiativeCommitment,
  now: Date = new Date(),
): boolean {
  if (commitment.withdrawnAt === null) return true;
  const withdrawn = Date.parse(commitment.withdrawnAt);
  // Unparseable withdrawal is treated as withdrawn — never leak on bad data.
  if (Number.isNaN(withdrawn)) return false;
  return withdrawn > now.getTime();
}

export function hasNameDisplayConsent(
  commitment: InitiativeCommitment,
  now: Date = new Date(),
): boolean {
  if (!isCommitmentActive(commitment, now)) return false;
  if (!commitment.nameDisplayConsent) return false;
  const granted = commitment.nameDisplayConsentedAt;
  if (!granted || Number.isNaN(Date.parse(granted))) return false;
  if (Date.parse(granted) > now.getTime()) return false;
  const withdrawn = commitment.nameDisplayWithdrawnAt;
  if (withdrawn === null) return true;
  const stamp = Date.parse(withdrawn);
  if (Number.isNaN(stamp)) return false;
  return stamp > now.getTime();
}

/**
 * The total is SUPPRESSED below the threshold: a small count in a small
 * community identifies its members (D-7 decision).
 */
export function countActiveCommitments(
  commitments: readonly InitiativeCommitment[],
  threshold: number = SMALL_NUMBER_THRESHOLD,
  now: Date = new Date(),
): StatValue {
  const active = commitments.filter((c) => isCommitmentActive(c, now)).length;
  return suppressSmallNumber(active, threshold);
}

/**
 * User ids whose name-display consent is active. Sorted by userId so the list
 * carries NO temporal ranking and NO badges (HRD P15 §4).
 */
export function selectNameDisplayCandidates(
  commitments: readonly InitiativeCommitment[],
  now: Date = new Date(),
): readonly string[] {
  const ids = new Set<string>();
  for (const commitment of commitments) {
    if (hasNameDisplayConsent(commitment, now)) ids.add(commitment.userId);
  }
  return Object.freeze(Array.from(ids).sort((a, b) => a.localeCompare(b)));
}
