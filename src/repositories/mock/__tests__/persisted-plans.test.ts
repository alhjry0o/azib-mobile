import AsyncStorage from '@react-native-async-storage/async-storage';
import { crudRepositoryContract } from '../../__tests__/contracts/crud.contract';
import { createMockBudgetPlanRepository } from '../budget-plan';
import { createMockChecklistRepository } from '../checklist';
import { createSecureJsonStore } from '../secure-persistence';

// P20 (#100): plans/checklists now live in encrypted SecureStore chunks, so
// AsyncStorage.clear() no longer isolates them. Each test uses a UNIQUE storage
// key (the SecureStore jest mock is a per-file Map). Contract runs already do
// this; the persistence suite below migrates from fixed keys + clear() to keys.
let planSeq = 0;
let checklistSeq = 0;
let planKey = '';
let checklistKey = '';
describe('MockBudgetPlanRepository (contract)', () => {
  // ONE key per TEST, not per getRepo() call: the protected contract may call
  // getRepo() more than once inside a single test and must see the same data.
  beforeEach(() => {
    planSeq += 1;
    planKey = `test-plan-${planSeq}`;
  });
  crudRepositoryContract({
    getRepo: () => createMockBudgetPlanRepository({ storageKey: planKey }),
    validCreate: { ownerId: 'owner-1', name: 'Plan A' },
    invalidCreate: { ownerId: '', name: '' },
    validUpdate: { name: 'Plan B' },
    expectedDataOrigin: 'demo',
  });
});

describe('MockChecklistRepository (contract)', () => {
  beforeEach(() => {
    checklistSeq += 1;
    checklistKey = `test-checklist-${checklistSeq}`;
  });
  crudRepositoryContract({
    getRepo: () => createMockChecklistRepository({ storageKey: checklistKey }),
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

describe('offline persistence and per-owner isolation (secure)', () => {
  let seq = 0;
  const nextKey = (prefix: string): string => {
    seq += 1;
    return `${prefix}-${seq}`;
  };

  it('keeps plans after the repository instance is re-created', async () => {
    const key = nextKey('persist-plan');
    const first = createMockBudgetPlanRepository({ storageKey: key });
    const created = await first.create({
      ownerId: 'owner-1',
      name: 'Persisted plan',
      lines: [{ id: 'l1', category: 'housing', amount: 600000 }],
      savedAmount: 250000,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const second = createMockBudgetPlanRepository({ storageKey: key });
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
    const key = nextKey('persist-mutate');
    const first = createMockBudgetPlanRepository({ storageKey: key });
    const created = await first.create({ ownerId: 'owner-1', name: 'Before' });
    if (!created.ok) throw new Error('setup failed');
    await first.update(created.value.id, { name: 'After', savedAmount: 1000 });

    const second = createMockBudgetPlanRepository({ storageKey: key });
    const updated = await second.getById(created.value.id);
    if (updated.ok && updated.value) {
      expect(updated.value.name).toBe('After');
      expect(updated.value.savedAmount).toBe(1000);
    }
    await second.delete(created.value.id);

    const third = createMockBudgetPlanRepository({ storageKey: key });
    const gone = await third.getById(created.value.id);
    if (gone.ok) expect(gone.value).toBeNull();
  });

  it('never returns another owner’s plans through listByOwner', async () => {
    const key = nextKey('isolation-plan');
    const repo = createMockBudgetPlanRepository({ storageKey: key });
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
    const key = nextKey('isolation-checklist');
    const first = createMockChecklistRepository({ storageKey: key });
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
    const second = createMockChecklistRepository({ storageKey: key });
    const mine = await second.listByOwner('owner-1');
    expect(mine.ok).toBe(true);
    if (mine.ok) {
      expect(mine.value.length).toBe(1);
      expect(mine.value[0]?.items[0]?.state).toBe('needed');
    }
  });

  it('starts empty on a corrupt payload instead of crashing', async () => {
    const key = nextKey('corrupt-plan');
    const store = createSecureJsonStore();
    await store.write(key, '{not json');
    const repo = createMockBudgetPlanRepository({ storageKey: key });
    const listed = await repo.list();
    expect(listed.ok).toBe(true);
    if (listed.ok) expect(listed.value.total).toBe(0);
  });

  it('drops records that fail entity validation on read', async () => {
    const key = nextKey('bad-record');
    const store = createSecureJsonStore();
    await store.write(
      key,
      JSON.stringify([{ id: 'x', ownerId: 'o', name: 'n', lines: 'not-an-array' }]),
    );
    const repo = createMockBudgetPlanRepository({ storageKey: key });
    const listed = await repo.list();
    expect(listed.ok).toBe(true);
    if (listed.ok) expect(listed.value.total).toBe(0);
  });

  it('propagates forced errors on every method', async () => {
    const repo = createMockBudgetPlanRepository({
      storageKey: nextKey('forced-error'),
      forceErrorKind: 'Network',
    });
    const result = await repo.listByOwner('owner-1');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('Network');
  });

  it('migrates legacy AsyncStorage plans into SecureStore and removes plaintext', async () => {
    const key = nextKey('migrate-plan');
    const legacy = JSON.stringify([
      {
        id: 'bp-legacy-1',
        ownerId: 'owner-1',
        name: 'Legacy plan',
        lines: [],
        savedAmount: 0,
        targetDate: null,
        currency: 'YER',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        dataOrigin: 'demo',
      },
    ]);
    await AsyncStorage.setItem(key, legacy);

    const repo = createMockBudgetPlanRepository({ storageKey: key });
    const listed = await repo.list();
    expect(listed.ok).toBe(true);
    if (listed.ok) expect(listed.value.total).toBe(1);
    await expect(AsyncStorage.getItem(key)).resolves.toBeNull();

    // A fresh instance reads from SecureStore (no legacy left).
    const again = createMockBudgetPlanRepository({ storageKey: key });
    const found = await again.getById('bp-legacy-1');
    if (found.ok && found.value) expect(found.value.name).toBe('Legacy plan');
    else throw new Error('migrated plan not recovered');
  });

  it('persists a 60-line plan across instances via chunked SecureStore', async () => {
    const key = nextKey('large-plan');
    const lines = Array.from({ length: 60 }, (_, i) => ({
      id: `l${i}`,
      // Array.from widens a bare literal to string; PlanCategory needs the literal type.
      category: 'housing' as const,
      amount: 1000 + i,
    }));
    const first = createMockBudgetPlanRepository({ storageKey: key });
    const created = await first.create({ ownerId: 'owner-1', name: 'Big', lines });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const second = createMockBudgetPlanRepository({ storageKey: key });
    const found = await second.getById(created.value.id);
    expect(found.ok).toBe(true);
    if (found.ok && found.value) expect(found.value.lines.length).toBe(60);
    else throw new Error('large plan not recovered');
  });
});
