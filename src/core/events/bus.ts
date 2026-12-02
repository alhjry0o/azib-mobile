// Synchronous in-memory domain bus. No persistence, no network.
// A throwing subscriber is isolated: it can never break the publisher or
// the other subscribers.
import { AppError } from '@/core/errors';
import { logger } from '@/core/logger';
import { ok, type Result } from '@/core/result';
import { hasSafeParams, isDomainEventType, type DomainEvent, type DomainEventType } from './types';

export type DomainEventListener = (event: DomainEvent) => void;
export type Unsubscribe = () => void;

export interface EventBus {
  publish(event: DomainEvent): Result<void>;
  subscribe(listener: DomainEventListener): Unsubscribe;
  subscribeTo(type: DomainEventType, listener: DomainEventListener): Unsubscribe;
  /** Test/maintenance helper: drops every subscription. */
  clear(): void;
  subscriberCount(): number;
}

interface Registration {
  readonly type: DomainEventType | null;
  readonly listener: DomainEventListener;
}

export function createEventBus(): EventBus {
  const registrations = new Set<Registration>();

  function add(registration: Registration): Unsubscribe {
    registrations.add(registration);
    return () => {
      registrations.delete(registration);
    };
  }

  return Object.freeze({
    publish(event: DomainEvent): Result<void> {
      if (!isDomainEventType(event.type)) {
        return { ok: false, error: AppError.validation({ code: 'UNKNOWN_EVENT_TYPE' }) };
      }
      if (!event.userId || !event.entityId) {
        return { ok: false, error: AppError.validation({ code: 'INVALID_EVENT_TARGET' }) };
      }
      if (Number.isNaN(Date.parse(event.occurredAt))) {
        return { ok: false, error: AppError.validation({ code: 'INVALID_EVENT_TIME' }) };
      }
      if (!hasSafeParams(event.params)) {
        return { ok: false, error: AppError.validation({ code: 'UNSAFE_EVENT_PARAMS' }) };
      }
      // Snapshot so a listener that unsubscribes during dispatch cannot
      // mutate the iteration order.
      for (const registration of Array.from(registrations)) {
        if (registration.type !== null && registration.type !== event.type) continue;
        try {
          registration.listener(event);
        } catch (caught) {
          logger.error('domain event subscriber failed', {
            type: event.type,
            reason: caught instanceof Error ? caught.message : 'unknown',
          });
        }
      }
      return ok(undefined);
    },

    subscribe(listener: DomainEventListener): Unsubscribe {
      return add({ type: null, listener });
    },

    subscribeTo(type: DomainEventType, listener: DomainEventListener): Unsubscribe {
      return add({ type, listener });
    },

    clear(): void {
      registrations.clear();
    },

    subscriberCount(): number {
      return registrations.size;
    },
  });
}

/** App-wide bus. Features publish; the notification layer subscribes. */
export const domainEvents: EventBus = createEventBus();
