// Append-only audit trail. Metadata is minimized: ids, statuses, rule version.
// Never payloads, never documents, never raw identifiers (THREAT_MODEL A7).
// P17.1: the port is narrowed to AuditSink — this service cannot read audit.
import type { Result } from '@/core/result';
import type { AuditAppendResult, AuditSink } from '@/core/audit';

export interface AuditEventInput {
  readonly actorId: string;
  readonly applicationId: string;
  readonly action: string;
  readonly from?: string;
  readonly to?: string;
  readonly ruleVersion?: string;
}

export async function appendApplicationAudit(
  audit: AuditSink,
  event: AuditEventInput,
): Promise<Result<AuditAppendResult>> {
  const meta: Record<string, unknown> = { applicationId: event.applicationId };
  if (event.from !== undefined) meta.from = event.from;
  if (event.to !== undefined) meta.to = event.to;
  if (event.ruleVersion !== undefined) meta.ruleVersion = event.ruleVersion;
  return audit.append({
    actorId: event.actorId,
    action: event.action,
    target: `application:${event.applicationId}`,
    meta,
  });
}
