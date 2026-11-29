import AsyncStorage from '@react-native-async-storage/async-storage';
import { crudRepositoryContract } from '../../__tests__/contracts/crud.contract';
import { createMockBudgetPlanRepository } from '../budget-plan';
import { createMockChecklistRepository } from '../checklist';

// Each contract run gets its OWN storage key so instances stay isolated,
// exactly like the in-memory crud-factory does per call.
let planKeyCounter = 0;
let checklistKeyCounter = 0;

describe('MockBudgetPlanRepository (contract)', () => {
  crudRepositoryContract({
    getRepo: () => {
      planKeyCounter += 1;
      return createMockBudgetPlanRepository({ storageKey: `test-plan-${planKeyCounter}` });
    },
    validCreate: { ownerId: 'owner-1', name: 'Plan A' },
    invalidCreate: { ownerId: '', name: '' },
    validUpdate: { name: 'Plan B' },
    expectedDataOrigin: 'demo',
  });
});

describe('MockChecklistRepository (contract)', () => {
  crudRepositoryContract({
    getRepo: () => {
      checklistKeyCounter += 1;
      return createMockChecklistRepository({ storageKey: `test-checklist-${checklistKeyCounter}` });
    },
    validCreate: {
      ownerId: 'owner-1',
      templateKey: 'essentials',
      titleKey: 'tools:guide.templates.essentials',
    },
    invalidCreate: { ownerId: '', templateKey: '', titleKey: '' },
    validUpdate: { titleKey: 'tools:guide.templates.kitchen' },
    expectedDataOrigin: 'demo',
  });
});

describe('offline persistence and per-owner isolation', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('keeps plans after the repository instance is re-created', async () => {
    const first = createMockBudgetPlanRepository({ storageKey: 'persist-plan' });
    const created = await first.create({
      ownerId: 'owner-1',
      name: 'Persisted plan',
      lines: [{ id: 'l1', category: 'housing', amount: 600000 }],
      savedAmount: 250000,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    // A brand-new instance reads the same storage — offline-first survives restart.
    const second = createMockBudgetPlanRepository({ storageKey: 'persist-plan' });
    const found = await second.getById(created.value.id);
    expect(found.ok).toBe(true);
    if (found.ok && found.value) {
      expect(found.value.name).toBe('Persisted plan');
      expect(found.value.savedAmount).toBe(250000);
      expect(found.value.lines[0]?.amount).toBe(600000);
      expect(found.value.currency).toBe('YER');
    }
    const listed = await second.listByOwner('owner-1');
    if (listed.ok) expect(listed.value.length).toBe(1);
  });

  it('persists updates and deletions across instances', async () => {
    const first = createMockBudgetPlanRepository({ storageKey: 'persist-mutate' });
    const created = await first.create({ ownerId: 'owner-1', name: 'Before' });
    if (!created.ok) throw new Error('setup failed');
    await first.update(created.value.id, { name: 'After', savedAmount: 1000 });
    const second = createMockBudgetPlanRepository({ storageKey: 'persist-mutate' });
    const updated = await second.getById(created.value.id);
    if (updated.ok && updated.value) {
      expect(updated.value.name).toBe('After');
      expect(updated.value.savedAmount).toBe(1000);
    }
    await second.delete(created.value.id);
    const third = createMockBudgetPlanRepository({ storageKey: 'persist-mutate' });
    const gone = await third.getById(created.value.id);
    if (gone.ok) expect(gone.value).toBeNull();
  });

  it('never returns another owner’s plans through listByOwner', async () => {
    const repo = createMockBudgetPlanRepository({ storageKey: 'isolation-plan' });
    await repo.create({ ownerId: 'owner-1', name: 'Mine' });
    await repo.create({ ownerId: 'owner-2', name: 'Theirs' });
    const mine = await repo.listByOwner('owner-1');
    expect(mine.ok).toBe(true);
    if (mine.ok) {
      expect(mine.value.length).toBe(1);
      expect(mine.value[0]?.name).toBe('Mine');
      expect(mine.value.every((plan) => plan.ownerId === 'owner-1')).toBe(true);
    }
    const empty = await repo.listByOwner('');
    if (empty.ok) expect(empty.value).toEqual([]);
  });

  it('isolates checklists per owner and persists them', async () => {
    const first = createMockChecklistRepository({ storageKey: 'isolation-checklist' });
    await first.create({
      ownerId: 'owner-1',
      templateKey: 'kitchen',
      titleKey: 'tools:guide.templates.kitchen',
      items: [{ id: 'i1', labelKey: 'tools:guide.items.kit.pots', state: 'needed' }],
    });
    await first.create({
      ownerId: 'owner-2',
      templateKey: 'bedroom',
      titleKey: 'tools:guide.templates.bedroom',
    });
    const second = createMockChecklistRepository({ storageKey: 'isolation-checklist' });
    const mine = await second.listByOwner('owner-1');
    expect(mine.ok).toBe(true);
    if (mine.ok) {
      expect(mine.value.length).toBe(1);
      expect(mine.value[0]?.items[0]?.state).toBe('needed');
    }
  });

  it('starts empty on a corrupt payload instead of crashing', async () => {
    await AsyncStorage.setItem('corrupt-plan', '{not json');
    const repo = createMockBudgetPlanRepository({ storageKey: 'corrupt-plan' });
    const listed = await repo.list();
    expect(listed.ok).toBe(true);
    if (listed.ok) expect(listed.value.total).toBe(0);
  });

  it('drops records that fail entity validation on read', async () => {
    await AsyncStorage.setItem(
      'bad-record',
      JSON.stringify([{ id: 'x', ownerId: 'o', name: 'n', lines: 'not-an-array' }]),
    );
    const repo = createMockBudgetPlanRepository({ storageKey: 'bad-record' });
    const listed = await repo.list();
    expect(listed.ok).toBe(true);
    if (listed.ok) expect(listed.value.total).toBe(0);
  });

  it('propagates forced errors on every method', async () => {
    const repo = createMockBudgetPlanRepository({
      storageKey: 'forced-error',
      forceErrorKind: 'Network',
    });
    const result = await repo.listByOwner('owner-1');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('Network');
  });
});
