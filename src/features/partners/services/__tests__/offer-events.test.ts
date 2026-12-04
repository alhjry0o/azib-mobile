import { domainEvents, type DomainEvent } from '@/core/events';
import { ok } from '@/core/result';
import { createMockAuditRepository } from '@/repositories/mock/audit';
import { createMockOfferRepository } from '@/repositories/mock/offer';
import type { PartnerRepository } from '@/repositories/contracts/partner';
import type { PartnerVerificationRepository } from '@/repositories/contracts/partner-verification';
import { expireOffer, publishOffer, type OfferLifecycleDeps } from '../offer-lifecycle-service';

function setup(ownerId: string | null = 'owner-1'): OfferLifecycleDeps {
  const partners = {
    getById: async () =>
      ok({ id: 'partner-1', ownerId, status: 'verified' } as unknown as never),
  } as unknown as PartnerRepository;
  const verifications = {
    getLatest: async () => ok({ status: 'verified', validUntil: null } as unknown as never),
  } as unknown as PartnerVerificationRepository;
  return {
    offers: createMockOfferRepository(),
    partners,
    verifications,
    audit: createMockAuditRepository(),
  };
}

async function offerAt(deps: OfferLifecycleDeps, status: string): Promise<string> {
  const created = await deps.offers.create({
    partnerId: 'partner-1',
    titleKey: 'marketplace:offers.title',
    discountPercent: 10,
  });
  if (!created.ok) throw new Error('setup failed');
  const moved = await deps.offers.update(created.value.id, { status: status as never });
  if (!moved.ok) throw new Error('status setup failed');
  return created.value.id;
}

describe('offer lifecycle publishes events additively', () => {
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

  it('announces publication to the partner owner with the offer id', async () => {
    const deps = setup();
    const offerId = await offerAt(deps, 'approved');
    const published = await publishOffer(deps, offerId, 'admin', 'mod-1');
    expect(published.ok).toBe(true);
    expect(seen.length).toBe(1);
    expect(seen[0]?.type).toBe('offer.published');
    expect(seen[0]?.userId).toBe('owner-1');
    expect(seen[0]?.entityId).toBe(offerId);
  });

  it('announces expiry with the PARTNER id in params for the route', async () => {
    const deps = setup();
    const offerId = await offerAt(deps, 'active');
    const expired = await expireOffer(deps, offerId, 'system-1');
    expect(expired.ok).toBe(true);
    expect(seen.length).toBe(1);
    expect(seen[0]?.type).toBe('offer.expired');
    expect(seen[0]?.params?.id).toBe('partner-1');
    expect(seen[0]?.entityId).toBe(offerId);
  });

  it('never guesses a recipient when the partner has no owner', async () => {
    const deps = setup(null);
    const offerId = await offerAt(deps, 'active');
    const expired = await expireOffer(deps, offerId, 'system-1');
    expect(expired.ok).toBe(true);
    expect(seen.length).toBe(0);
  });

  it('publishes nothing when publication is refused', async () => {
    const deps = setup();
    const offerId = await offerAt(deps, 'draft');
    const refused = await publishOffer(deps, offerId, 'admin', 'mod-1');
    expect(refused.ok).toBe(false);
    expect(seen.length).toBe(0);
  });
});
