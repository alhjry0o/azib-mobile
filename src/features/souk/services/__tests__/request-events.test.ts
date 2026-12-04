import { domainEvents, type DomainEvent } from '@/core/events';
import { ok } from '@/core/result';
import { createMockAuditRepository } from '@/repositories/mock/audit';
import { createMockSettingsRepository } from '@/repositories/mock/settings';
import { createMockSoukRequestRepository } from '@/repositories/mock/souk-request';
import type { SoukItem, SoukRepository } from '@/repositories/contracts/souk';
import { DEFAULT_SOUK_LIMITS } from '../../state/limits';
import {
  cancelRequest,
  completeRequest,
  createRequest,
  decideRequest,
  resolveRequestRouting,
  type SoukRequestDeps,
} from '../request-service';

const NOW = new Date('2026-06-01T00:00:00.000Z');
const REASON = 'I need this item for my family home setup this month.';

/** Behavioural in-memory item store: only the fields the service reads. */
function itemStore(donorId: string): SoukRepository {
  let current = {
    id: 'item-1',
    donorId,
    titleKey: 'marketplace:souk.customItem',
    category: 'furniture',
    status: 'available',
    createdAt: NOW.toISOString(),
    updatedAt: NOW.toISOString(),
    dataOrigin: 'demo',
  } as unknown as SoukItem;
  return {
    getById: async () => ok(current),
    list: async () => ok({ items: [current], total: 1, limit: 20, offset: 0 }),
    create: async () => ok(current),
    update: async (_id: string, patch: Record<string, unknown>) => {
      current = { ...current, ...patch } as SoukItem;
      return ok(current);
    },
    delete: async () => ok(undefined),
  } as unknown as SoukRepository;
}

function setup(donorId = 'donor-1'): SoukRequestDeps {
  return {
    souk: itemStore(donorId),
    requests: createMockSoukRequestRepository(),
    audit: createMockAuditRepository(),
    settings: createMockSettingsRepository(),
  };
}

describe('souk request events (#84)', () => {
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

  it('announces a new request to the donor with ids only', async () => {
    const deps = setup();
    const created = await createRequest(
      deps,
      'item-1',
      'requester-1',
      REASON,
      DEFAULT_SOUK_LIMITS,
      NOW,
    );
    expect(created.ok).toBe(true);
    expect(seen.length).toBe(1);
    expect(seen[0]?.type).toBe('souk.request_received');
    expect(seen[0]?.userId).toBe('donor-1');
    const serialized = JSON.stringify(seen[0]);
    expect(serialized).not.toContain(REASON);
    expect(serialized).not.toContain('requester-1');
  });

  it('announces acceptance and rejection to the requester', async () => {
    const deps = setup();
    const first = await createRequest(
      deps,
      'item-1',
      'requester-1',
      REASON,
      DEFAULT_SOUK_LIMITS,
      NOW,
    );
    const second = await createRequest(
      deps,
      'item-1',
      'requester-2',
      REASON,
      DEFAULT_SOUK_LIMITS,
      NOW,
    );
    if (!first.ok || !second.ok) throw new Error('setup failed');
    const accepted = await decideRequest(
      deps,
      first.value.id,
      'donor-1',
      'member',
      'accepted',
      NOW,
    );
    expect(accepted.ok).toBe(true);
    const acceptedEvent = seen.find((event) => event.type === 'souk.request_accepted');
    expect(acceptedEvent?.userId).toBe('requester-1');
    const rejected = await decideRequest(
      deps,
      second.value.id,
      'donor-1',
      'member',
      'rejected',
      NOW,
      'marketplace:souk.inbox.rejectReason',
    );
    expect(rejected.ok).toBe(true);
    const rejectedEvent = seen.find((event) => event.type === 'souk.request_rejected');
    expect(rejectedEvent?.userId).toBe('requester-2');
    expect(rejectedEvent?.params?.reason).toBe('marketplace:souk.inbox.rejectReason');
  });

  it('announces handover to both parties exactly once each', async () => {
    const deps = setup();
    const created = await createRequest(
      deps,
      'item-1',
      'requester-1',
      REASON,
      DEFAULT_SOUK_LIMITS,
      NOW,
    );
    if (!created.ok) throw new Error('setup failed');
    await decideRequest(deps, created.value.id, 'donor-1', 'member', 'accepted', NOW);
    await deps.requests.update(created.value.id, {
      donorConfirmedAt: NOW.toISOString(),
      recipientConfirmedAt: NOW.toISOString(),
    });
    const completed = await completeRequest(deps, created.value.id, 'donor-1', NOW);
    expect(completed.ok).toBe(true);
    const handovers = seen.filter((event) => event.type === 'souk.handover_completed');
    expect(handovers.length).toBe(2);
    expect(handovers.map((event) => event.userId).sort()).toEqual([
      'donor-1',
      'requester-1',
    ]);
  });

  it('publishes nothing when the action fails', async () => {
    const deps = setup();
    const own = await createRequest(
      deps,
      'item-1',
      'donor-1',
      REASON,
      DEFAULT_SOUK_LIMITS,
      NOW,
    );
    expect(own.ok).toBe(false);
    expect(seen.length).toBe(0);
  });

  it('does not announce a cancellation', async () => {
    const deps = setup();
    const created = await createRequest(
      deps,
      'item-1',
      'requester-1',
      REASON,
      DEFAULT_SOUK_LIMITS,
      NOW,
    );
    if (!created.ok) throw new Error('setup failed');
    const before = seen.length;
    const cancelled = await cancelRequest(deps, created.value.id, 'requester-1', 'member');
    expect(cancelled.ok).toBe(true);
    expect(seen.length).toBe(before);
  });
});

describe('request routing derived from settings (#85)', () => {
  afterEach(() => {
    domainEvents.clear();
  });

  it('defaults to donor and only accepts the exact staff value', () => {
    expect(resolveRequestRouting(undefined)).toBe('donor');
    expect(resolveRequestRouting(null)).toBe('donor');
    expect(resolveRequestRouting({})).toBe('donor');
    expect(resolveRequestRouting({ soukRequestRouting: 'anything' })).toBe('donor');
    expect(resolveRequestRouting({ soukRequestRouting: 'staff' })).toBe('staff');
  });

  it('keeps donor decisions working without any settings record', async () => {
    const deps = setup();
    const created = await createRequest(
      deps,
      'item-1',
      'requester-1',
      REASON,
      DEFAULT_SOUK_LIMITS,
      NOW,
    );
    if (!created.ok) throw new Error('setup failed');
    const decided = await decideRequest(
      deps,
      created.value.id,
      'donor-1',
      'member',
      'accepted',
      NOW,
    );
    expect(decided.ok).toBe(true);
  });

  it('blocks the donor and allows staff when settings route to staff', async () => {
    const deps = setup();
    await deps.settings?.update('system_settings', { soukRequestRouting: 'staff' });
    const created = await createRequest(
      deps,
      'item-1',
      'requester-1',
      REASON,
      DEFAULT_SOUK_LIMITS,
      NOW,
    );
    if (!created.ok) throw new Error('setup failed');
    const donor = await decideRequest(
      deps,
      created.value.id,
      'donor-1',
      'member',
      'accepted',
      NOW,
    );
    expect(donor.ok).toBe(false);
    if (!donor.ok) expect(donor.error.meta.code).toBe('NO_PERMISSION');
    const staff = await decideRequest(
      deps,
      created.value.id,
      'mod-1',
      'moderator',
      'accepted',
      NOW,
    );
    expect(staff.ok).toBe(true);
  });

  it('works unchanged when the caller supplies no settings repository', async () => {
    const withSettings = setup();
    const legacy: SoukRequestDeps = {
      souk: withSettings.souk,
      requests: withSettings.requests,
      audit: withSettings.audit,
    };
    const created = await createRequest(
      legacy,
      'item-1',
      'requester-1',
      REASON,
      DEFAULT_SOUK_LIMITS,
      NOW,
    );
    if (!created.ok) throw new Error('setup failed');
    const decided = await decideRequest(
      legacy,
      created.value.id,
      'donor-1',
      'member',
      'accepted',
      NOW,
    );
    expect(decided.ok).toBe(true);
  });
});
