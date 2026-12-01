import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import type { AuditRepository } from '@/repositories/contracts/audit';
import type {
  InitiativeCommitment,
  InitiativeRepository,
} from '@/repositories/contracts/initiative';
import { CHARTER_CLAUSES, isCharterClause } from '../state/charter';

export interface CharterDeps {
  readonly initiatives: InitiativeRepository;
  readonly audit: AuditRepository;
}

async function loadOwned(
  deps: CharterDeps,
  commitmentId: string,
  userId: string,
): Promise<Result<InitiativeCommitment>> {
  if (!userId) return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
  const found = await deps.initiatives.getById(commitmentId);
  if (!found.ok) return found;
  const commitment = found.value;
  if (!commitment) {
    return { ok: false, error: AppError.notFound({ code: 'COMMITMENT_NOT_FOUND' }) };
  }
  if (commitment.userId !== userId) {
    return { ok: false, error: AppError.forbidden({ code: 'NOT_COMMITMENT_OWNER' }) };
  }
  return ok(commitment);
}

/** Explicit consent to every clause is required — no implicit commitment. */
export async function commitToCharter(
  deps: CharterDeps,
  userId: string,
  initiativeKey: string,
  acknowledgedClauses: readonly string[],
): Promise<Result<InitiativeCommitment>> {
  if (!userId) return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
  const acknowledged = new Set(acknowledgedClauses);
  for (const clause of CHARTER_CLAUSES) {
    if (!acknowledged.has(clause)) {
      return { ok: false, error: AppError.validation({ code: 'CLAUSES_NOT_ACKNOWLEDGED' }) };
    }
  }
  for (const clause of acknowledgedClauses) {
    if (!isCharterClause(clause)) {
      return { ok: false, error: AppError.validation({ code: 'UNKNOWN_CLAUSE' }) };
    }
  }
  const existing = await deps.initiatives.listByUser(userId);
  if (!existing.ok) return existing;
  const active = existing.value.find(
    (c) => c.initiativeKey === initiativeKey && c.withdrawnAt === null,
  );
  if (active) return ok(active);

  const created = await deps.initiatives.create({
    initiativeKey,
    userId,
    clauseKeys: [...CHARTER_CLAUSES],
  });
  if (!created.ok) return created;
  await deps.audit.append({
    actorId: userId,
    action: 'initiative.committed',
    target: `initiative:${initiativeKey}`,
  });
  return ok(created.value);
}

export async function withdrawCommitment(
  deps: CharterDeps,
  commitmentId: string,
  userId: string,
  now: Date,
): Promise<Result<InitiativeCommitment>> {
  const owned = await loadOwned(deps, commitmentId, userId);
  if (!owned.ok) return owned;
  const stamp = now.toISOString();
  const moved = await deps.initiatives.update(commitmentId, {
    withdrawnAt: stamp,
    nameDisplayConsent: false,
    nameDisplayWithdrawnAt: stamp,
  });
  if (!moved.ok) return moved;
  await deps.audit.append({
    actorId: userId,
    action: 'initiative.withdrawn',
    target: `initiative-commitment:${commitmentId}`,
  });
  return ok(moved.value);
}

/** Name display is a SEPARATE, withdrawable consent. */
export async function setNameDisplayConsent(
  deps: CharterDeps,
  commitmentId: string,
  userId: string,
  consent: boolean,
  now: Date,
): Promise<Result<InitiativeCommitment>> {
  const owned = await loadOwned(deps, commitmentId, userId);
  if (!owned.ok) return owned;
  const snapshot = owned.value;
  if (snapshot.withdrawnAt !== null) {
    return { ok: false, error: AppError.conflict({ code: 'COMMITMENT_WITHDRAWN' }) };
  }
  const stamp = now.toISOString();
  const moved = await deps.initiatives.update(commitmentId, {
    nameDisplayConsent: consent,
    ...(consent
      ? { nameDisplayConsentedAt: stamp, nameDisplayWithdrawnAt: null }
      : { nameDisplayWithdrawnAt: stamp }),
  });
  if (!moved.ok) return moved;
  await deps.audit.append({
    actorId: userId,
    action: consent ? 'initiative.nameConsent.granted' : 'initiative.nameConsent.withdrawn',
    target: `initiative-commitment:${commitmentId}`,
  });
  return ok(moved.value);
}
