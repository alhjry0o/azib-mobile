import type { Application } from '@/repositories/contracts/application';
import { selectPublishableStories, toPublicationConsent } from '../stories-service';

const NOW = new Date('2026-06-01T00:00:00.000Z');

function application(id: string, status: string): Application {
  return {
    id,
    applicantId: 'a1',
    programId: 'p1',
    status,
    requestedAmount: 5000,
    currency: 'YER',
    notes: 'private',
    reviewerNote: 'private',
    createdAt: '2026-05-01T00:00:00.000Z',
    updatedAt: '2026-05-01T00:00:00.000Z',
    dataOrigin: 'demo',
  } as unknown as Application;
}

describe('consent adapter is fail-closed', () => {
  it('rejects missing, ungranted, unparseable and future consent', () => {
    expect(toPublicationConsent('a1', null, NOW)).toBeNull();
    expect(toPublicationConsent('a1', undefined, NOW)).toBeNull();
    expect(toPublicationConsent('', { grantedAt: '2026-05-01T00:00:00.000Z' }, NOW)).toBeNull();
    expect(
      toPublicationConsent('a1', { granted: false, grantedAt: '2026-05-01T00:00:00.000Z' }, NOW),
    ).toBeNull();
    expect(toPublicationConsent('a1', { grantedAt: null }, NOW)).toBeNull();
    expect(toPublicationConsent('a1', { grantedAt: 'nope' }, NOW)).toBeNull();
    expect(
      toPublicationConsent('a1', { grantedAt: '2026-07-01T00:00:00.000Z' }, NOW),
    ).toBeNull();
  });

  it('accepts an active consent and rejects a revoked one', () => {
    const active = toPublicationConsent(
      'a1',
      { granted: true, grantedAt: '2026-05-01T00:00:00.000Z', revokedAt: null },
      NOW,
    );
    expect(active?.subjectId).toBe('a1');
    expect(
      toPublicationConsent(
        'a1',
        { grantedAt: '2026-05-01T00:00:00.000Z', revokedAt: '2026-05-20T00:00:00.000Z' },
        NOW,
      ),
    ).toBeNull();
  });
});

describe('story publication reuses the proven gate', () => {
  it('publishes only approved/disbursed cases with an active consent', () => {
    const applications = [
      application('a1', 'approved'),
      application('a2', 'disbursed'),
      application('a3', 'in_review'),
    ];
    const consent = toPublicationConsent(
      'a1',
      { grantedAt: '2026-05-01T00:00:00.000Z', revokedAt: null },
      NOW,
    );
    const stories = selectPublishableStories(applications, consent ? [consent] : [], { now: NOW });
    expect(stories.map((s) => s.id)).toEqual(['a1']);
  });

  it('drops the story immediately when consent is withdrawn', () => {
    const applications = [application('a1', 'approved')];
    const revoked = toPublicationConsent(
      'a1',
      { grantedAt: '2026-05-01T00:00:00.000Z', revokedAt: '2026-05-20T00:00:00.000Z' },
      NOW,
    );
    expect(revoked).toBeNull();
    expect(selectPublishableStories(applications, [], { now: NOW })).toEqual([]);
  });

  it('never leaks applicant, program, notes or amounts', () => {
    const consent = toPublicationConsent(
      'a1',
      { grantedAt: '2026-05-01T00:00:00.000Z' },
      NOW,
    );
    const stories = selectPublishableStories(
      [application('a1', 'approved')],
      consent ? [consent] : [],
      { now: NOW },
    );
    const serialized = JSON.stringify(stories);
    expect(serialized).not.toContain('applicantId');
    expect(serialized).not.toContain('programId');
    expect(serialized).not.toContain('requestedAmount');
    expect(serialized).not.toContain('private');
  });
});
