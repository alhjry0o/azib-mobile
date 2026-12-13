// Enforces the unified machine, persists the change, and writes an audit entry.
// Appeal is an AXIS operation (openAppeal / resolveAppeal), never a status.
// Known limitation: status + metadata are two calls in the mock, so a partial
// failure can leave them out of sync. P18 makes the transition atomic.
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import { publishDomainEvent, type DomainEventType } from '@/core/events';
import { canOpenAppeal } from '@/contracts-vendor/enums';
import type {
  Application,
  ApplicationRepository,
  UpdateApplicationInput,
} from '@/repositories/contracts/application';
import type { AuditRepository } from '@/repositories/contracts/audit';
import { assertTransition, toWorkflowStatus, type WorkflowActor } from '../state-machine';
import { appendApplicationAudit } from './audit-trail';

export interface WorkflowDeps {
  readonly applications: ApplicationRepository;
  readonly audit: AuditRepository;
}

export interface TransitionParams {
  readonly applicationId: string;
  readonly to: Parameters<typeof assertTransition>[1];
  readonly actor: WorkflowActor;
  readonly actorId: string;
  readonly patch?: UpdateApplicationInput;
  readonly reviewerNote?: string;
  readonly now?: Date;
}

/** Maps a unified status to its registered notification type. */
export function applicationEventType(to: string): DomainEventType {
  if (to === 'info_required') return 'application.info_required';
  if (to === 'approved') return 'application.approved';
  if (to === 'rejected') return 'application.rejected';
  return 'application.status_updated';
}

async function load(
  deps: WorkflowDeps,
  applicationId: string,
): Promise<Result<Application>> {
  const found = await deps.applications.getById(applicationId);
  if (!found.ok) return found;
  if (!found.value) {
    return { ok: false, error: AppError.notFound({ code: 'APPLICATION_NOT_FOUND' }) };
  }
  return { ok: true, value: found.value };
}

export async function applyTransition(
  deps: WorkflowDeps,
  params: TransitionParams,
): Promise<Result<Application>> {
  const existing = await load(deps, params.applicationId);
  if (!existing.ok) return existing;
  const from = toWorkflowStatus(existing.value.status);
  const allowed = assertTransition(from, params.to, params.actor);
  if (!allowed.ok) return allowed;

  if (params.patch) {
    const patched = await deps.applications.update(params.applicationId, params.patch);
    if (!patched.ok) return patched;
  }

  const moved =
    params.to === 'submitted'
      ? await deps.applications.submit(params.applicationId)
      : await deps.applications.updateStatus(
          params.applicationId,
          params.to,
          params.reviewerNote,
        );
  if (!moved.ok) return moved;

  await appendApplicationAudit(deps.audit, {
    actorId: params.actorId,
    applicationId: params.applicationId,
    action: `application.${params.to}`,
    from,
    to: params.to,
    ruleVersion: moved.value.evaluation?.ruleVersion,
  });

  publishDomainEvent({
    type: applicationEventType(params.to),
    userId: moved.value.applicantId,
    entityId: params.applicationId,
    occurredAt: (params.now ?? new Date()).toISOString(),
  });

  return moved;
}

export interface OpenAppealParams {
  readonly applicationId: string;
  readonly actorId: string;
  readonly statement: string;
  readonly documentIds: readonly string[];
  readonly appealWindowDays?: number;
  readonly now?: Date;
}

/** An appeal may open only on a rejected request, once, inside the window. */
export async function openAppeal(
  deps: WorkflowDeps,
  params: OpenAppealParams,
): Promise<Result<Application>> {
  const existing = await load(deps, params.applicationId);
  if (!existing.ok) return existing;
  const snapshot = existing.value;
  const appealAxis = snapshot.appealStatus ?? 'none';
  if (!canOpenAppeal(snapshot.status, appealAxis) || snapshot.appeal) {
    return { ok: false, error: AppError.conflict({ code: 'APPEAL_ALREADY_USED' }) };
  }
  const decidedAt = snapshot.decision?.decidedAt;
  const windowDays = params.appealWindowDays;
  const now = params.now ?? new Date();
  if (decidedAt && windowDays !== undefined) {
    const elapsed = now.getTime() - Date.parse(decidedAt);
    if (Number.isFinite(elapsed) && elapsed > windowDays * 24 * 60 * 60 * 1000) {
      return { ok: false, error: AppError.conflict({ code: 'APPEAL_WINDOW_CLOSED' }) };
    }
  }
  const moved = await deps.applications.update(params.applicationId, {
    appealStatus: 'open',
    appeal: {
      submittedAt: now.toISOString(),
      statement: params.statement,
      documentIds: [...params.documentIds],
      status: 'pending',
      resolution: null,
    },
  });
  if (!moved.ok) return moved;
  await appendApplicationAudit(deps.audit, {
    actorId: params.actorId,
    applicationId: params.applicationId,
    action: 'application.appeal.open',
    from: snapshot.status,
    to: snapshot.status,
  });
  publishDomainEvent({
    type: 'application.status_updated',
    userId: moved.value.applicantId,
    entityId: params.applicationId,
    occurredAt: now.toISOString(),
  });
  return moved;
}

export interface ResolveAppealParams {
  readonly applicationId: string;
  readonly actorId: string;
  readonly outcome: 'approved' | 'rejected';
  readonly reasonKeys: readonly string[];
  readonly now?: Date;
}

/**
 * Axis-driven resolution. The outcome may set 'approved' from 'rejected',
 * which the plain transition table does not allow — this mirrors the HRD
 * migration row `appeal_resolved → approved | rejected` and is declared as an
 * axis override, not an application transition.
 */
export async function resolveAppeal(
  deps: WorkflowDeps,
  params: ResolveAppealParams,
): Promise<Result<Application>> {
  const existing = await load(deps, params.applicationId);
  if (!existing.ok) return existing;
  const snapshot = existing.value;
  if ((snapshot.appealStatus ?? 'none') !== 'open' || !snapshot.appeal) {
    return { ok: false, error: AppError.conflict({ code: 'NO_OPEN_APPEAL' }) };
  }
  const now = params.now ?? new Date();
  const patched = await deps.applications.update(params.applicationId, {
    appealStatus: 'resolved',
    appeal: {
      ...snapshot.appeal,
      status: 'resolved',
      resolution: {
        outcome: params.outcome,
        reasonKeys: [...params.reasonKeys],
        reviewerId: params.actorId,
        decidedAt: now.toISOString(),
      },
    },
  });
  if (!patched.ok) return patched;
  const moved = await deps.applications.updateStatus(params.applicationId, params.outcome);
  if (!moved.ok) return moved;
  await appendApplicationAudit(deps.audit, {
    actorId: params.actorId,
    applicationId: params.applicationId,
    action: 'application.appeal.resolved',
    from: snapshot.status,
    to: params.outcome,
  });
  publishDomainEvent({
    type: applicationEventType(params.outcome),
    userId: moved.value.applicantId,
    entityId: params.applicationId,
    occurredAt: now.toISOString(),
  });
  return moved;
}
