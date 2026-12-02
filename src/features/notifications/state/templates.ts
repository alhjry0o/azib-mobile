// Event → notification conversion. Pure. No storage, no clock, no PII.
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import { hasSafeParams, type DomainEvent } from '@/core/events';
import type { CreateInAppNotificationInput } from '@/repositories/contracts/notification';
import { notificationDefinition, resolveRoute } from './registry';

export function notificationFromEvent(
  event: DomainEvent,
): Result<CreateInAppNotificationInput> {
  const definition = notificationDefinition(event.type);
  if (!definition) {
    return { ok: false, error: AppError.validation({ code: 'UNREGISTERED_NOTIFICATION_TYPE' }) };
  }
  if (!event.userId) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_EVENT_TARGET' }) };
  }
  if (!hasSafeParams(event.params)) {
    return { ok: false, error: AppError.validation({ code: 'UNSAFE_EVENT_PARAMS' }) };
  }
  const params: Readonly<Record<string, string>> = {
    id: event.entityId,
    ...(event.params ?? {}),
  };
  const deepLink = resolveRoute(definition.route, params);
  if (!deepLink) {
    return { ok: false, error: AppError.validation({ code: 'UNRESOLVED_ROUTE' }) };
  }
  return ok(
    Object.freeze({
      userId: event.userId,
      titleKey: definition.titleKey,
      bodyKey: definition.bodyKey,
      type: definition.type,
      priority: definition.priority,
      category: definition.category,
      deepLink,
      bodyParams: event.params ?? null,
    }),
  );
}

/** Body interpolation params are keys/ids only — never user-authored text. */
export function bodyParamsOf(
  notification: { readonly bodyParams?: Readonly<Record<string, string>> | null },
): Readonly<Record<string, string>> {
  return notification.bodyParams ?? {};
}
