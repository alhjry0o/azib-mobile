import { DOMAIN_EVENT_TYPES } from '@/core/events';
import type { DomainEvent } from '@/core/events';
import { NOTIFICATION_TYPES, notificationDefinition, resolveRoute } from '../registry';
import { bodyParamsOf, notificationFromEvent } from '../templates';

const AT = '2026-06-01T00:00:00.000Z';

function event(type: DomainEvent['type'], params?: Record<string, string>): DomainEvent {
  return { type, userId: 'u1', entityId: 'entity-1', occurredAt: AT, params };
}

describe('notification registry', () => {
  it('registers every domain event type exactly once', () => {
    expect(NOTIFICATION_TYPES.length).toBe(DOMAIN_EVENT_TYPES.length);
    const registered = NOTIFICATION_TYPES.map((entry) => entry.type);
    expect(new Set(registered).size).toBe(registered.length);
    for (const type of DOMAIN_EVENT_TYPES) {
      expect(notificationDefinition(type)).not.toBeNull();
    }
    expect(notificationDefinition('made.up')).toBeNull();
  });

  it('uses i18n keys and internal routes only', () => {
    for (const entry of NOTIFICATION_TYPES) {
      expect(entry.titleKey.startsWith('common:notifications.types.')).toBe(true);
      expect(entry.bodyKey.startsWith('common:notifications.types.')).toBe(true);
      expect(entry.route.startsWith('/')).toBe(true);
    }
  });

  it('marks the date change urgent and offers low', () => {
    expect(notificationDefinition('wedding.date_changed')?.priority).toBe('urgent');
    expect(notificationDefinition('offer.published')?.priority).toBe('low');
    expect(notificationDefinition('souk.request_received')?.category).toBe('marketplace');
    expect(notificationDefinition('volunteer.task_assigned')?.category).toBe('volunteers');
  });

  it('resolves routes and refuses half-built destinations', () => {
    expect(resolveRoute('/assistance/:id/decision', { id: 'a1' })).toBe('/assistance/a1/decision');
    expect(resolveRoute('/assistance/:id', {})).toBeNull();
    expect(resolveRoute('https://evil.test/:id', { id: 'a1' })).toBeNull();
    expect(resolveRoute('/souk/inbox', {})).toBe('/souk/inbox');
  });
});

describe('event → notification conversion', () => {
  it('converts every registered type into a keyed notification', () => {
    for (const type of DOMAIN_EVENT_TYPES) {
      const result = notificationFromEvent(event(type));
      expect(result.ok).toBe(true);
      if (!result.ok) continue;
      expect(result.value.userId).toBe('u1');
      expect(result.value.type).toBe(type);
      expect(result.value.deepLink?.startsWith('/')).toBe(true);
      expect(result.value.deepLink).not.toContain(':id');
    }
  });

  it('refuses an unregistered type and unsafe params', () => {
    const unknown = notificationFromEvent(event('made.up' as never));
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.error.meta.code).toBe('UNREGISTERED_NOTIFICATION_TYPE');
    const unsafe = notificationFromEvent(event('wedding.invitation', { note: 'free text' }));
    expect(unsafe.ok).toBe(false);
    if (!unsafe.ok) expect(unsafe.error.meta.code).toBe('UNSAFE_EVENT_PARAMS');
  });

  it('never leaks a name, amount or phone into the notification', () => {
    const result = notificationFromEvent(
      event('application.rejected', { reason: 'assistance:reasons.rejection.priorAssistance' }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const serialized = JSON.stringify(result.value);
    expect(serialized).not.toContain('requestedAmount');
    expect(serialized).not.toContain('applicantId');
    expect(serialized).not.toContain('+967');
    expect(bodyParamsOf(result.value)).toEqual({
      reason: 'assistance:reasons.rejection.priorAssistance',
    });
  });

  it('defaults body params to an empty object', () => {
    expect(bodyParamsOf({})).toEqual({});
    expect(bodyParamsOf({ bodyParams: null })).toEqual({});
  });
});
