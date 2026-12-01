import { createMockAuditRepository } from '@/repositories/mock/audit';
import { createMockInitiativeRepository } from '@/repositories/mock/initiative';
import { CHARTER_CLAUSES, MARRIAGE_FACILITATION_KEY } from '../../state/charter';
import { commitToCharter, setNameDisplayConsent, withdrawCommitment } from '../charter-service';

function setup() {
  return {
    initiatives: createMockInitiativeRepository(),
    audit: createMockAuditRepository(),
  };
}

const NOW = new Date('2026-06-01T00:00:00.000Z');

describe('charter service', () => {
  it('requires explicit acknowledgement of every clause', async () => {
    const deps = setup();
    const partial = await commitToCharter(deps, 'u1', MARRIAGE_FACILITATION_KEY, [
      CHARTER_CLAUSES[0] ?? '',
    ]);
    expect(partial.ok).toBe(false);
    if (!partial.ok) expect(partial.error.meta.code).toBe('CLAUSES_NOT_ACKNOWLEDGED');
    const listed = await deps.initiatives.listByUser('u1');
    if (listed.ok) expect(listed.value.length).toBe(0);
  });

  it('rejects an unknown clause and an anonymous user', async () => {
    const deps = setup();
    const unknown = await commitToCharter(deps, 'u1', MARRIAGE_FACILITATION_KEY, [
      ...CHARTER_CLAUSES,
      'made_up_clause',
    ]);
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.error.meta.code).toBe('UNKNOWN_CLAUSE');
    const anonymous = await commitToCharter(deps, '', MARRIAGE_FACILITATION_KEY, CHARTER_CLAUSES);
    expect(anonymous.ok).toBe(false);
    if (!anonymous.ok) expect(anonymous.error.kind).toBe('Auth');
  });

  it('commits once, is idempotent while active, and writes an audit entry', async () => {
    const deps = setup();
    const first = await commitToCharter(deps, 'u1', MARRIAGE_FACILITATION_KEY, CHARTER_CLAUSES);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.value.withdrawnAt).toBeNull();
    expect(first.value.nameDisplayConsent).toBe(false);
    const second = await commitToCharter(deps, 'u1', MARRIAGE_FACILITATION_KEY, CHARTER_CLAUSES);
    expect(second.ok).toBe(true);
    if (second.ok) expect(second.value.id).toBe(first.value.id);
    const listed = await deps.initiatives.listByUser('u1');
    if (listed.ok) expect(listed.value.length).toBe(1);
    const entries = await deps.audit.list();
    if (entries.ok) expect(entries.value.total).toBe(1);
  });

  it('withdrawal also revokes name display and is owner-only', async () => {
    const deps = setup();
    const created = await commitToCharter(deps, 'u1', MARRIAGE_FACILITATION_KEY, CHARTER_CLAUSES);
    if (!created.ok) throw new Error('setup failed');
    const stranger = await withdrawCommitment(deps, created.value.id, 'u2', NOW);
    expect(stranger.ok).toBe(false);
    if (!stranger.ok) expect(stranger.error.meta.code).toBe('NOT_COMMITMENT_OWNER');

    await setNameDisplayConsent(deps, created.value.id, 'u1', true, NOW);
    const withdrawn = await withdrawCommitment(deps, created.value.id, 'u1', NOW);
    expect(withdrawn.ok).toBe(true);
    if (!withdrawn.ok) return;
    expect(withdrawn.value.withdrawnAt).toBe(NOW.toISOString());
    expect(withdrawn.value.nameDisplayConsent).toBe(false);
    expect(withdrawn.value.nameDisplayWithdrawnAt).toBe(NOW.toISOString());
  });

  it('name consent is separate, withdrawable, and refused after withdrawal', async () => {
    const deps = setup();
    const created = await commitToCharter(deps, 'u1', MARRIAGE_FACILITATION_KEY, CHARTER_CLAUSES);
    if (!created.ok) throw new Error('setup failed');
    const granted = await setNameDisplayConsent(deps, created.value.id, 'u1', true, NOW);
    expect(granted.ok).toBe(true);
    if (!granted.ok) return;
    expect(granted.value.nameDisplayConsent).toBe(true);
    expect(granted.value.nameDisplayConsentedAt).toBe(NOW.toISOString());

    const revoked = await setNameDisplayConsent(deps, created.value.id, 'u1', false, NOW);
    expect(revoked.ok).toBe(true);
    if (revoked.ok) {
      expect(revoked.value.nameDisplayConsent).toBe(false);
      expect(revoked.value.nameDisplayWithdrawnAt).toBe(NOW.toISOString());
    }

    await withdrawCommitment(deps, created.value.id, 'u1', NOW);
    const afterWithdrawal = await setNameDisplayConsent(deps, created.value.id, 'u1', true, NOW);
    expect(afterWithdrawal.ok).toBe(false);
    if (!afterWithdrawal.ok) expect(afterWithdrawal.error.meta.code).toBe('COMMITMENT_WITHDRAWN');
  });

  it('allows a fresh commitment after withdrawal', async () => {
    const deps = setup();
    const created = await commitToCharter(deps, 'u1', MARRIAGE_FACILITATION_KEY, CHARTER_CLAUSES);
    if (!created.ok) throw new Error('setup failed');
    await withdrawCommitment(deps, created.value.id, 'u1', NOW);
    const again = await commitToCharter(deps, 'u1', MARRIAGE_FACILITATION_KEY, CHARTER_CLAUSES);
    expect(again.ok).toBe(true);
    if (again.ok) expect(again.value.id).not.toBe(created.value.id);
  });
});
