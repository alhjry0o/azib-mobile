// Success stories reuse the PROVEN publication gate (rule 7). No second gate.
// The application → consent extraction is intentionally NOT done here: the
// shape of PublicationConsentRecord is unverified, so the caller supplies
// consents explicitly (wired in P15.2 after the contract is confirmed).
import {
  selectPublicSupportCases,
  type PublicSupportCase,
  type SupportCaseContext,
} from '@/features/home/anonymize';
import { isConsentActive, type PublicationConsent } from '@/features/home/consent-gate';
import type { Application } from '@/repositories/contracts/application';

/** Minimal structural shape the adapter accepts. Fail-closed on anything else. */
export interface ConsentRecordLike {
  readonly granted?: boolean;
  readonly grantedAt?: string | null;
  readonly revokedAt?: string | null;
}

export function toPublicationConsent(
  subjectId: string,
  record: ConsentRecordLike | null | undefined,
  now: Date = new Date(),
): PublicationConsent | null {
  if (!subjectId) return null;
  if (!record) return null;
  if (record.granted === false) return null;
  const grantedAt = record.grantedAt ?? null;
  if (!grantedAt) return null;
  if (Number.isNaN(Date.parse(grantedAt))) return null;
  const candidate: PublicationConsent = Object.freeze({
    subjectId,
    grantedAt,
    revokedAt: record.revokedAt ?? null,
  });
  return isConsentActive(candidate, now) ? candidate : null;
}

export function selectPublishableStories(
  applications: readonly Application[],
  consents: readonly PublicationConsent[],
  context: SupportCaseContext = {},
): readonly PublicSupportCase[] {
  return selectPublicSupportCases(applications, consents, context);
}
