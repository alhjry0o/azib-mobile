import type { Application } from '@/repositories/contracts/application';
import { consentFromApplication, selectRecordedStories } from '../stories-service';

const NOW = new Date('2026-06-01T00:00:00.000Z');

function application(id: string, status: string, consent?: unknown): Application {
  const base = {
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
  };
  return (consent === undefined
    ? base
    : { ...base, publicationConsent: consent }) as unknown as Application;
}

describe('consentFromApplication is fail-closed', () => {
  it('returns null when the field is absent or malformed', () => {
    expect(consentFromApplication(application('a1', 'approved'), NOW)).toBeNull();
    expect(consentFromApplication(application('a1', 'approved', null), NOW)).toBeNull();
    expect(consentFromApplication(application('a1', 'approved', 'yes'), NOW)).toBeNull();
    expect(consentFromApplication(application('a1', 'approved', {}), NOW)).toBeNull();
    expect(
      consentFromApplication(application('a1', 'approved', { grantedAt: 123 }), NOW),
    ).toBeNull();
    expect(
      consentFromApplication(application('a1', 'approved', { grantedAt: 'nope' }), NOW),
    ).toBeNull();
  });

  it('accepts an active recorded consent and rejects a revoked one', () => {
    const active = consentFromApplication(
      application('a1', 'approved', {
        granted: true,
        grantedAt: '2026-05-01T00:00:00.000Z',
        revokedAt: null,
      }),
      NOW,
    );
    expect(active?.subjectId).toBe('a1');
    expect(
      consentFromApplication(
        application('a1', 'approved', {
          grantedAt: '2026-05-01T00:00:00.000Z',
          revokedAt: '2026-05-20T00:00:00.000Z',
        }),
        NOW,
      ),
    ).toBeNull();
    expect(
      consentFromApplication(
        application('a1', 'approved', {
          granted: false,
          grantedAt: '2026-05-01T00:00:00.000Z',
        }),
        NOW,
      ),
    ).toBeNull();
  });
});

describe('selectRecordedStories wires consent to the proven gate', () => {
  it('publishes only consented approved/disbursed cases', () => {
    const rows = [
      application('a1', 'approved', { grantedAt: '2026-05-01T00:00:00.000Z' }),
      application('a2', 'disbursed'),
      application('a3', 'in_review', { grantedAt: '2026-05-01T00:00:00.000Z' }),
    ];
    const stories = selectRecordedStories(rows, { now: NOW });
    expect(stories.map((s) => s.id)).toEqual(['a1']);
  });

  it('drops the story the moment consent is withdrawn', () => {
    const rows = [
      application('a1', 'approved', {
        grantedAt: '2026-05-01T00:00:00.000Z',
        revokedAt: '2026-05-30T00:00:00.000Z',
      }),
    ];
    expect(selectRecordedStories(rows, { now: NOW })).toEqual([]);
  });

  it('never leaks applicant, program, amount or notes', () => {
    const rows = [application('a1', 'approved', { grantedAt: '2026-05-01T00:00:00.000Z' })];
    const serialized = JSON.stringify(selectRecordedStories(rows, { now: NOW }));
    expect(serialized).not.toContain('applicantId');
    expect(serialized).not.toContain('programId');
    expect(serialized).not.toContain('requestedAmount');
    expect(serialized).not.toContain('private');
  });
});
