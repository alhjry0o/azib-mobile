import { createEventBus } from '../bus';
import { DOMAIN_EVENT_TYPES, hasSafeParams } from '../types';
import type { DomainEvent } from '../types';

const AT = '2026-06-01T00:00:00.000Z';

function event(patch: Partial<DomainEvent> = {}): DomainEvent {
  return {
    type: 'wedding.invitation',
    userId: 'u1',
    entityId: 'w1',
    occurredAt: AT,
    ...patch,
  };
}

describe('domain event bus', () => {
  it('registers exactly sixteen event types', () => {
    expect(DOMAIN_EVENT_TYPES.length).toBe(16);
    expect(new Set(DOMAIN_EVENT_TYPES).size).toBe(16);
  });

  it('delivers to subscribers and stops after unsubscribe', () => {
    const bus = createEventBus();
    const seen: string[] = [];
    const unsubscribe = bus.subscribe((e) => seen.push(e.type));
    expect(bus.publish(event()).ok).toBe(true);
    expect(seen).toEqual(['wedding.invitation']);
    unsubscribe();
    bus.publish(event());
    expect(seen.length).toBe(1);
    expect(bus.subscriberCount()).toBe(0);
  });

  it('filters by type with subscribeTo', () => {
    const bus = createEventBus();
    const seen: string[] = [];
    bus.subscribeTo('offer.published', (e) => seen.push(e.type));
    bus.publish(event());
    bus.publish(event({ type: 'offer.published', entityId: 'o1' }));
    expect(seen).toEqual(['offer.published']);
  });

  it('isolates a throwing subscriber from the publisher and the others', () => {
    const bus = createEventBus();
    const seen: string[] = [];
    bus.subscribe(() => {
      throw new Error('subscriber blew up');
    });
    bus.subscribe((e) => seen.push(e.entityId));
    const result = bus.publish(event());
    expect(result.ok).toBe(true);
    expect(seen).toEqual(['w1']);
  });

  it('rejects unknown types, missing targets and bad timestamps', () => {
    const bus = createEventBus();
    const unknown = bus.publish(event({ type: 'made.up' as never }));
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.error.meta.code).toBe('UNKNOWN_EVENT_TYPE');
    expect(bus.publish(event({ userId: '' })).ok).toBe(false);
    expect(bus.publish(event({ entityId: '' })).ok).toBe(false);
    expect(bus.publish(event({ occurredAt: 'nope' })).ok).toBe(false);
  });

  it('rejects any payload that could carry PII or free text', () => {
    const bus = createEventBus();
    const withPhone = bus.publish(event({ params: { phone: '+967771234567' } }));
    expect(withPhone.ok).toBe(false);
    if (!withPhone.ok) expect(withPhone.error.meta.code).toBe('UNSAFE_EVENT_PARAMS');
    expect(bus.publish(event({ params: { note: 'free text here' } })).ok).toBe(false);
    expect(bus.publish(event({ params: { mail: 'a@b.co' } })).ok).toBe(false);
    expect(bus.publish(event({ params: { name: 'اسم' } })).ok).toBe(false); // i18n-allow-arabic
    expect(bus.publish(event({ params: { reason: 'assistance:reasons.rejection.x' } })).ok).toBe(
      true,
    );
  });

  it('exposes a reusable param guard', () => {
    expect(hasSafeParams(undefined)).toBe(true);
    expect(hasSafeParams({ id: 'abc-1' })).toBe(true);
    expect(hasSafeParams({ id: '' })).toBe(false);
    expect(hasSafeParams({ id: 'x'.repeat(201) })).toBe(false);
  });
});
