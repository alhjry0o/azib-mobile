import { domainEvents, type DomainEvent } from '@/core/events';
import { createMockApplicationRepository } from '@/repositories/mock/application';
import { createMockAuditRepository } from '@/repositories/mock/audit';
import { applicationEventType, applyTransition } from '../workflow-service';

function setup() {
  return {
    applications: createMockApplicationRepository(),
    audit: createMockAuditRepository(),
  };
}

describe('applicationEventType mapping', () => {
  it('maps the three dedicated types and falls back for everything else', () => {
    expect(applicationEventType('info_required')).toBe('application.info_required');
    expect(applicationEventType('approved')).toBe('application.approved');
    expect(applicationEventType('rejected')).toBe('application.rejected');
    for (const other of ['submitted', 'under_review', 'committee_review', 'waitlisted', 'closed']) {
      expect(applicationEventType(other)).toBe('application.status_updated');
    }
  });
});

describe('workflow publishes events additively', () => {
  let seen: DomainEvent[] = [];
  let stop: (() => void) | null = null;

  beforeEach(() => {
    seen = [];
    stop = domainEvents.subscribe((event) => seen.push(event));
  });

  afterEach(() => {
    stop?.();
    stop = null;
    domainEvents.clear();
  });

  it('announces a successful transition to the applicant with ids only', async () => {
    const deps = setup();
    const created = await deps.applications.create({
      applicantId: 'applicant-1',
      programId: 'p1',
      requestedAmount: 5000,
    });
    if (!created.ok) throw new Error('setup failed');
    const moved = await applyTransition(deps, {
      applicationId: created.value.id,
      to: 'submitted',
      actor: 'applicant',
      actorId: 'applicant-1',
    });
    expect(moved.ok).toBe(true);
    expect(seen.length).toBe(1);
    expect(seen[0]?.type).toBe('application.status_updated');
    expect(seen[0]?.userId).toBe('applicant-1');
    expect(seen[0]?.entityId).toBe(created.value.id);
    const serialized = JSON.stringify(seen[0]);
    expect(serialized).not.toContain('requestedAmount');
    expect(serialized).not.toContain('5000');
  });

  it('publishes nothing when the transition is refused', async () => {
    const deps = setup();
    const created = await deps.applications.create({
      applicantId: 'applicant-1',
      programId: 'p1',
      requestedAmount: 5000,
    });
    if (!created.ok) throw new Error('setup failed');
    const refused = await applyTransition(deps, {
      applicationId: created.value.id,
      to: 'approved',
      actor: 'applicant',
      actorId: 'applicant-1',
    });
    expect(refused.ok).toBe(false);
    expect(seen.length).toBe(0);
  });

  it('publishes nothing for an unknown application', async () => {
    const deps = setup();
    const missing = await applyTransition(deps, {
      applicationId: 'nope',
      to: 'submitted',
      actor: 'applicant',
      actorId: 'applicant-1',
    });
    expect(missing.ok).toBe(false);
    expect(seen.length).toBe(0);
  });
});
