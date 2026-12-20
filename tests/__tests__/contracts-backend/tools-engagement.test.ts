// Personal tools + engagement. The owner APPROVED hard deletion for plans and
// checklists (P18b.3 أ §3): deleted_at exists (0048) but is NOT client-writable,
// while table-level DELETE is granted.
//
// The deleted_at READ filter cannot be simulated from the client, so the last
// test proves it end-to-end through request_account_deletion() on a SEPARATE
// throwaway account.
import { createSupabaseBudgetPlanRepository } from '@/repositories/supabase/budget-plans';
import { createSupabaseChecklistRepository } from '@/repositories/supabase/checklists';
import { createSupabaseInitiativeRepository } from '@/repositories/supabase/initiatives';
import { createSupabaseLearnEngagementRepository } from '@/repositories/supabase/learn-engagement';
import { makeContext, uniqueKey, type ContractContext } from './harness';

const OTHER_USER = '00000000-0000-4000-8000-000000000002';
const SLUG = 'contract-article';

describe('personal tools + engagement on a real stack', () => {
  let ctx: ContractContext | undefined;

  const plans = () => createSupabaseBudgetPlanRepository(ctx!.client);
  const lists = () => createSupabaseChecklistRepository(ctx!.client);
  const initiatives = () => createSupabaseInitiativeRepository(ctx!.client);
  const learn = () => createSupabaseLearnEngagementRepository(ctx!.client);

  beforeAll(async () => {
    ctx = await makeContext();
  });

  afterAll(async () => {
    await ctx?.dispose();
  });

  beforeEach(async () => {
    for (const table of ['budget_plans', 'checklists', 'saved_items'] as const) {
      const column = table === 'saved_items' ? 'user_id' : 'owner_id';
      const { error } = await ctx!.client.from(table).delete().eq(column, ctx!.userId);
      if (error) throw new Error(`cleanup failed: ${table}`);
    }
  });

  it('budgetPlans.delete is a HARD delete and listByOwner shrinks', async () => {
    const created = await plans().create({ ownerId: ctx!.userId, name: 'Plan A' });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const before = await plans().listByOwner(ctx!.userId);
    expect(before.ok).toBe(true);
    if (before.ok) expect(before.value.length).toBe(1);
    const removed = await plans().delete(created.value.id);
    expect(removed.ok).toBe(true);
    const found = await plans().getById(created.value.id);
    expect(found.ok).toBe(true);
    if (found.ok) expect(found.value).toBeNull();
    const after = await plans().listByOwner(ctx!.userId);
    expect(after.ok).toBe(true);
    if (after.ok) expect(after.value.length).toBe(0);
  });

  it('checklists.delete is a HARD delete and listByOwner shrinks', async () => {
    const created = await lists().create({
      ownerId: ctx!.userId,
      templateKey: 'essentials',
      titleKey: 'tools:guide.templates.essentials',
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const removed = await lists().delete(created.value.id);
    expect(removed.ok).toBe(true);
    const found = await lists().getById(created.value.id);
    expect(found.ok).toBe(true);
    if (found.ok) expect(found.value).toBeNull();
    const after = await lists().listByOwner(ctx!.userId);
    expect(after.ok).toBe(true);
    if (after.ok) expect(after.value.length).toBe(0);
  });

  it('initiatives.create records a real, active pledge', async () => {
    const r = await initiatives().create({
      initiativeKey: uniqueKey('charter'),
      userId: ctx!.userId,
      clauseKeys: ['learn:charter.clause1'],
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.dataOrigin).toBe('real');
      expect(r.value.withdrawnAt).toBeNull();
      expect(r.value.nameDisplayConsent).toBe(false);
    }
  });

  it('initiatives.create is idempotent for the same key and user', async () => {
    const key = uniqueKey('charter');
    const first = await initiatives().create({
      initiativeKey: key,
      userId: ctx!.userId,
      clauseKeys: ['learn:charter.clause1'],
    });
    const second = await initiatives().create({
      initiativeKey: key,
      userId: ctx!.userId,
      clauseKeys: ['learn:charter.clause1'],
    });
    expect(first.ok && second.ok).toBe(true);
    if (first.ok && second.ok) expect(second.value.id).toBe(first.value.id);
  });

  it('name-display consent is separate from the pledge', async () => {
    const created = await initiatives().create({
      initiativeKey: uniqueKey('charter'),
      userId: ctx!.userId,
      clauseKeys: ['learn:charter.clause1'],
    });
    if (!created.ok) throw new Error('pledge setup failed');
    const r = await initiatives().update(created.value.id, {
      nameDisplayConsent: true,
      nameDisplayConsentedAt: new Date().toISOString(),
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.nameDisplayConsent).toBe(true);
      expect(r.value.withdrawnAt).toBeNull();
    }
  });

  it('withdrawal stamps a timestamp and keeps the trail', async () => {
    const created = await initiatives().create({
      initiativeKey: uniqueKey('charter'),
      userId: ctx!.userId,
      clauseKeys: ['learn:charter.clause1'],
    });
    if (!created.ok) throw new Error('pledge setup failed');
    const r = await initiatives().update(created.value.id, {
      withdrawnAt: new Date().toISOString(),
      nameDisplayConsent: false,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.withdrawnAt).not.toBeNull();
    const found = await initiatives().getById(created.value.id);
    expect(found.ok).toBe(true);
    if (found.ok) expect(found.value).not.toBeNull();
  });

  it('pledge reads are owner-scoped', async () => {
    const key = uniqueKey('charter');
    const created = await initiatives().create({
      initiativeKey: key,
      userId: ctx!.userId,
      clauseKeys: ['learn:charter.clause1'],
    });
    if (!created.ok) throw new Error('pledge setup failed');
    const byKey = await initiatives().listByInitiative(key);
    expect(byKey.ok).toBe(true);
    if (byKey.ok) {
      expect(byKey.value.length).toBe(1);
      expect(byKey.value.every((p) => p.userId === ctx!.userId)).toBe(true);
    }
    const byUser = await initiatives().listByUser(ctx!.userId);
    expect(byUser.ok).toBe(true);
    if (byUser.ok) expect(byUser.value.some((p) => p.id === created.value.id)).toBe(true);
  });

  it('a pledge with no acknowledged clause is a Validation error', async () => {
    const r = await initiatives().create({
      initiativeKey: uniqueKey('charter'),
      userId: ctx!.userId,
      clauseKeys: [],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.kind).toBe('Validation');
  });

  it('learnEngagement saves by SLUG and is idempotent', async () => {
    const first = await learn().save(ctx!.userId, SLUG);
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.value.articleSlug).toBe(SLUG);
      expect(first.value.dataOrigin).toBe('real');
    }
    const second = await learn().save(ctx!.userId, SLUG);
    expect(second.ok).toBe(true);
    if (first.ok && second.ok) expect(second.value.id).toBe(first.value.id);
  });

  it('listSaved returns the slug and unsave removes exactly it', async () => {
    const saved = await learn().save(ctx!.userId, SLUG);
    expect(saved.ok).toBe(true);
    const listed = await learn().listSaved(ctx!.userId);
    expect(listed.ok).toBe(true);
    if (listed.ok) expect(listed.value.some((s) => s.articleSlug === SLUG)).toBe(true);
    const removed = await learn().unsave(ctx!.userId, SLUG);
    expect(removed.ok).toBe(true);
    const after = await learn().listSaved(ctx!.userId);
    expect(after.ok).toBe(true);
    if (after.ok) expect(after.value.some((s) => s.articleSlug === SLUG)).toBe(false);
  });

  it('an over-long slug is a Validation error', async () => {
    const r = await learn().save(ctx!.userId, 'x'.repeat(121));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.kind).toBe('Validation');
  });

  it('saving for another owner is refused before any write', async () => {
    const r = await learn().save(OTHER_USER, SLUG);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.kind).toBe('Forbidden');
  });

  it('account deletion archives plans/checklists and removes saves', async () => {
    // A SEPARATE account: request_account_deletion() archives the whole account.
    const own = await makeContext();
    try {
      const ownPlans = createSupabaseBudgetPlanRepository(own.client);
      const ownLists = createSupabaseChecklistRepository(own.client);
      const ownLearn = createSupabaseLearnEngagementRepository(own.client);

      const plan = await ownPlans.create({ ownerId: own.userId, name: 'Doomed plan' });
      const list = await ownLists.create({
        ownerId: own.userId,
        templateKey: 'essentials',
        titleKey: 'tools:guide.templates.essentials',
      });
      const save = await ownLearn.save(own.userId, SLUG);
      expect(plan.ok && list.ok && save.ok).toBe(true);

      const { error } = await own.client.rpc('request_account_deletion');
      if (error) throw new Error('request_account_deletion failed');

      const plansAfter = await ownPlans.listByOwner(own.userId);
      expect(plansAfter.ok).toBe(true);
      if (plansAfter.ok) expect(plansAfter.value).toEqual([]);

      const listsAfter = await ownLists.listByOwner(own.userId);
      expect(listsAfter.ok).toBe(true);
      if (listsAfter.ok) expect(listsAfter.value).toEqual([]);

      const savesAfter = await ownLearn.listSaved(own.userId);
      expect(savesAfter.ok).toBe(true);
      if (savesAfter.ok) expect(savesAfter.value).toEqual([]);
    } finally {
      await own.dispose();
    }
  });
});
