// Append-only audit port. The mobile client may only APPEND applicant-side
// events; real auditing lives on the server (P18). There is deliberately no
// read, update or delete capability here.
//
// Structural types only: core must not import repository contracts.
// `AuditRepository` is structurally assignable to `AuditSink`, so every
// existing caller keeps working unchanged.
import type { Result } from '@/core/result';

export interface AuditAppendInput {
  readonly actorId: string;
  readonly action: string;
  readonly target: string;
  readonly meta?: Readonly<Record<string, unknown>>;
}

/** Minimal acknowledgement — never the full stored entry. */
export interface AuditAppendResult {
  readonly id: string;
}

export interface AuditSink {
  append(input: AuditAppendInput): Promise<Result<AuditAppendResult>>;
}

/** Adapts a richer repository down to the append-only port, dropping reads. */
export function createAuditSink(source: {
  append(input: AuditAppendInput): Promise<Result<AuditAppendResult>>;
}): AuditSink {
  return Object.freeze({
    append: (input: AuditAppendInput) => source.append(input),
  });
}
