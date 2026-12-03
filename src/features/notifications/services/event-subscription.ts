// THE single place where the domain bus is connected to notification delivery.
// Mounted once by NotificationEventsHost. No feature subscribes on its own.
import { domainEvents, type Unsubscribe } from '@/core/events';
import { logger } from '@/core/logger';
import { deliverEvent, type DeliveryPreferences, type NotificationDeps, type Translate } from './notification-service';

export type ReadPreferences = () => DeliveryPreferences;

export function startNotificationEvents(
  deps: NotificationDeps,
  readPreferences: ReadPreferences,
  translate: Translate,
): Unsubscribe {
  return domainEvents.subscribe((event) => {
    void (async () => {
      const result = await deliverEvent(deps, event, readPreferences(), new Date(), translate);
      if (!result.ok) {
        logger.warn('notification delivery failed', {
          type: event.type,
          code: result.error.meta.code ?? 'unknown',
        });
      }
    })();
  });
}
