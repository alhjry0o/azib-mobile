import { createMockContentRepository } from '../content';
import { createMockInitiativeRepository } from '../initiative';
import { createMockLearnEngagementRepository } from '../learn-engagement';
import { seedArticles } from '../../../../mocks/seed/learn-content';

describe('content stays read-only and is seeded explicitly', () => {
  it('has no write methods at all', () => {
    const repo = createMockContentRepository();
    expect('create' in repo).toBe(false);
    expect('update' in repo).toBe(false);
    expect('delete' in repo).toBe(false);
  });

  it('serves the injected articles with their approval fields', async () => {
    const repo = createMockContentRepository(undefined, seedArticles);
    const listed = await repo.list();
    expect(listed.ok).toBe(true);
    if (!listed.ok) return;
    expect(listed.value.total).toBe(seedArticles.length);
    const found = await repo.getBySlug('shared-budget-basics');
    expect(found.ok).toBe(true);
    if (found.ok && found.value) {
      expect(found.value.category).toBe('budget_management');
      expect(found.value.reviewedAt).toBeTruthy();
      expect(found.value.dataOrigin).toBe('demo');
    }
  });

  it('keeps a legacy 7-field record valid', async () => {
    const repo = createMockContentRepository(undefined, [
      {
        id: 'c1',
        slug: 'welcome',
        titleKey: 'learn:title',
        bodyKey: 'learn:notConnectedYet',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        dataOrigin: 'demo',
      },
    ]);
    const found = await repo.getBySlug('welcome');
    expect(found.ok).toBe(true);
    if (found.ok) expect(found.value?.category ?? null).toBeNull();
  });
});

describe('initiative repository', () => {
  it('creates a commitment with no name consent and no withdrawal', async () => {
    const repo = createMockInitiativeRepository();
    const created = await repo.create({
      initiativeKey: 'marriage_facilitation',
      userId: 'u1',
      clauseKeys: ['no_excessive_mahr'],
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.value.withdrawnAt).toBeNull();
    expect(created.value.nameDisplayConsent).toBe(false);
    expect(created.value.dataOrigin).toBe('demo');
  });

  it('lists by initiative and by user, updates, and returns NotFound', async () => {
    const repo = createMockInitiativeRepository();
    const created = await repo.create({
      initiativeKey: 'marriage_facilitation',
      userId: 'u1',
      clauseKeys: ['no_excessive_mahr'],
    });
    if (!created.ok) throw new Error('setup failed');
    const byUser = await repo.listByUser('u1');
    if (byUser.ok) expect(byUser.value.length).toBe(1);
    const byInitiative = await repo.listByInitiative('marriage_facilitation');
    if (byInitiative.ok) expect(byInitiative.value.length).toBe(1);
    const moved = await repo.update(created.value.id, {
      withdrawnAt: '2026-06-01T00:00:00.000Z',
    });
    expect(moved.ok).toBe(true);
    const missing = await repo.update('nope', { nameDisplayConsent: true });
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.error.kind).toBe('NotFound');
  });

  it('rejects invalid input and propagates forced errors', async () => {
    const repo = createMockInitiativeRepository();
    const bad = await repo.create({ initiativeKey: '', userId: '', clauseKeys: [] });
    expect(bad.ok).toBe(false);
    const forced = createMockInitiativeRepository({ forceErrorKind: 'Network' });
    const result = await forced.list();
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('Network');
  });
});

describe('learn engagement is isolated per owner', () => {
  it('saves once, lists only the owner rows, and unsaves', async () => {
    const repo = createMockLearnEngagementRepository();
    await repo.save('u1', 'shared-budget-basics');
    await repo.save('u1', 'shared-budget-basics');
    await repo.save('u2', 'respectful-disagreements');
    const mine = await repo.listSaved('u1');
    expect(mine.ok).toBe(true);
    if (mine.ok) {
      expect(mine.value.length).toBe(1);
      expect(mine.value.every((s) => s.userId === 'u1')).toBe(true);
    }
    await repo.unsave('u1', 'shared-budget-basics');
    const after = await repo.listSaved('u1');
    if (after.ok) expect(after.value.length).toBe(0);
    const empty = await repo.listSaved('');
    if (empty.ok) expect(empty.value).toEqual([]);
  });

  it('rejects invalid input', async () => {
    const repo = createMockLearnEngagementRepository();
    const bad = await repo.save('', '');
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.error.kind).toBe('Validation');
  });
});
