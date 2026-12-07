import type { Application } from '@/repositories/contracts/application';
import { createMockApplicationRepository } from '../application';
import { seedAssistancePayloads } from '../../../../mocks/seed/assistance';

const payload = seedAssistancePayloads[0];
const consenting = seedAssistancePayloads[1];

async function draft(withConsent = false) {
  const repo = createMockApplicationRepository();
  const created = await repo.create({
    applicantId: 'a1',
    programId: 'p1',
    requestedAmount: 120_000,
    payload: withConsent ? consenting : payload,
  });
  if (!created.ok) throw new Error('setup failed');
  return { repo, id: created.value.id };
}

describe('MockApplicationRepository — unified axis', () => {
  it('create keeps the defaults, the axes and the payload', async () => {
    const { repo, id } = await draft();
    const found = await repo.getById(id);
    expect(found.ok).toBe(true);
    if (!found.ok || !found.value) return;
    expect(found.value.status).toBe('draft');
    expect(found.value.appealStatus).toBe('none');
    expect(found.value.disbursementStatus).toBe('none');
    expect(found.value.dataOrigin).toBe('demo');
    expect(found.value.referenceNumber).toBeNull();
    expect(found.value.payload?.applicant.governorateId).toBe('sanaa');
  });

  it('submit mints a reference once and stamps submittedAt', async () => {
    const { repo, id } = await draft();
    const first = await repo.submit(id);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.value.status).toBe('submitted');
    expect(first.value.referenceNumber).toContain('AZIB-DEMO-');
    expect(first.value.submittedAt).toBeTruthy();
    await repo.updateStatus(id, 'info_required');
    const second = await repo.submit(id);
    expect(second.ok).toBe(true);
    if (second.ok) expect(second.value.referenceNumber).toBe(first.value.referenceNumber);
  });

  it('submit rejects a non-submittable status', async () => {
    const { repo, id } = await draft();
    await repo.updateStatus(id, 'approved');
    const result = await repo.submit(id);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.meta.code).toBe('INVALID_TRANSITION');
  });

  it('submit captures publication consent only when declared', async () => {
    const without = await draft(false);
    const noConsent = await without.repo.submit(without.id);
    if (noConsent.ok) expect(noConsent.value.publicationConsent).toBeNull();
    const withDecl = await draft(true);
    const granted = await withDecl.repo.submit(withDecl.id);
    expect(granted.ok).toBe(true);
    if (granted.ok) {
      expect(granted.value.publicationConsent?.revokedAt).toBeNull();
      expect(granted.value.publicationConsent?.version).toBeTruthy();
    }
  });

  it('update patches metadata and axes but never the status', async () => {
    const { repo, id } = await draft();
    const patched = await repo.update(id, {
      requestedAmount: 200_000,
      notes: 'updated',
      appealStatus: 'open',
    });
    expect(patched.ok).toBe(true);
    if (!patched.ok) return;
    expect(patched.value.requestedAmount).toBe(200_000);
    expect(patched.value.appealStatus).toBe('open');
    expect(patched.value.status).toBe('draft');
  });

  it('update and submit return NotFound for unknown ids', async () => {
    const repo = createMockApplicationRepository();
    const patched = await repo.update('nope', { notes: 'x' });
    const submitted = await repo.submit('nope');
    expect(patched.ok).toBe(false);
    expect(submitted.ok).toBe(false);
    if (!patched.ok) expect(patched.error.kind).toBe('NotFound');
    if (!submitted.ok) expect(submitted.error.kind).toBe('NotFound');
  });

  it('migrates a legacy persisted row on every read path', async () => {
    const legacy = {
      id: 'legacy-1',
      applicantId: 'a1',
      programId: 'p1',
      status: 'completed',
      requestedAmount: 1000,
      currency: 'YER',
      notes: null,
      reviewerNote: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      dataOrigin: 'demo',
    } as unknown as Application;
    const repo = createMockApplicationRepository({}, [legacy]);
    const found = await repo.getById('legacy-1');
    if (found.ok && found.value) {
      expect(found.value.status).toBe('closed');
      expect(found.value.disbursementStatus).toBe('confirmed');
    }
    const listed = await repo.list({ status: 'closed' });
    if (listed.ok) expect(listed.value.total).toBe(1);
    const mine = await repo.listByApplicant('a1');
    if (mine.ok) expect(mine.value[0]?.status).toBe('closed');
  });

  it('new statuses are filterable through list', async () => {
    const { repo, id } = await draft();
    await repo.updateStatus(id, 'info_required');
    const listed = await repo.list({ status: 'info_required' });
    expect(listed.ok).toBe(true);
    if (listed.ok) expect(listed.value.total).toBe(1);
  });
});
