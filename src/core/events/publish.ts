// Fire-and-forget publishing. A failed publish must NEVER break the feature
// that performed the action: we log and continue, we do not throw.
import { logger } from '@/core/logger';
import { domainEvents } from './bus';
import type { DomainEvent } from './types';

export function publishDomainEvent(event: DomainEvent): void {
  const result = domainEvents.publish(event);
  if (!result.ok) {
    logger.warn('domain event publish failed', {
      type: event.type,
      code: result.error.meta.code ?? 'unknown',
    });
  }
}
