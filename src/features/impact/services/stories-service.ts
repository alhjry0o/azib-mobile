// Success stories reuse the PROVEN publication gate (rule 7). No second gate.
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

/**
 * The ONLY place that reads the consent off an application.
 * Every field is type-guarded at runtime and ANY mismatch yields null, so a
 * wrong or absent shape can never publish a story (fail-closed).
 */
export function consentFromApplication(
  application: Application,
  now: Date = new Date(),
): PublicationConsent | null {
  const raw = (application as unknown as Record<string, unknown>).publicationConsent;
  if (typeof raw !== 'object' || raw === null) return null;
  const record = raw as Record<string, unknown>;
  const like: ConsentRecordLike = {
    ...(typeof record.granted === 'boolean' ? { granted: record.granted } : {}),
    grantedAt: typeof record.grantedAt === 'string' ? record.grantedAt : null,
    revokedAt: typeof record.revokedAt === 'string' ? record.revokedAt : null,
  };
  return toPublicationConsent(application.id, like, now);
}

export function selectPublishableStories(
  applications: readonly Application[],
  consents: readonly PublicationConsent[],
  context: SupportCaseContext = {},
): readonly PublicSupportCase[] {
  return selectPublicSupportCases(applications, consents, context);
}

/** Wires the recorded consent to the proven gate. No story without consent. */
export function selectRecordedStories(
  applications: readonly Application[],
  context: SupportCaseContext = {},
): readonly PublicSupportCase[] {
  const now = context.now ?? new Date();
  const consents: PublicationConsent[] = [];
  for (const application of applications) {
    const consent = consentFromApplication(application, now);
    if (consent) consents.push(consent);
  }
  return selectPublishableStories(applications, consents, { ...context, now });
}
