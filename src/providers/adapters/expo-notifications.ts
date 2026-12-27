// The ONLY module that imports expo-notifications / expo-device (ADR-0022).
// Local notifications are best-effort and honest: web and simulators are
// refused with a NotConnected error instead of pretending to deliver.
// Remote push is NOT implemented here — it needs FCM/APNs and a native build.
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AppError, toAppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import type { PermissionStatus, PushNotificationPayload } from '../contracts/notification';

export const PUSH_REQUIREMENTS_KEY = 'common:notifications.preferences.pushRequirements';

// P20 (#109): foreground presentation. Set at module scope so it is active
// before any notification arrives (the boundary loads with the container).
// Badge stays owned by the in-app unread source (#20), not the OS badge.
// Native only; web foreground presentation is out of scope.
export const FOREGROUND_NOTIFICATION_HANDLER = {
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
};

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler(FOREGROUND_NOTIFICATION_HANDLER);
}

export interface PushAvailability {
  readonly available: false;
  readonly reasonKey: string;
}

/** Remote push is never available in this build. Stated, not hidden. */
export function pushAvailability(): PushAvailability {
  return Object.freeze({ available: false as const, reasonKey: PUSH_REQUIREMENTS_KEY });
}

function platformGuard(): AppError | null {
  if (Platform.OS === 'web') {
    return AppError.notConnected({ code: 'LOCAL_NOTIFICATIONS_WEB_UNSUPPORTED' });
  }
  if (!Device.isDevice) {
    return AppError.notConnected({ code: 'PHYSICAL_DEVICE_REQUIRED' });
  }
  return null;
}

export async function requestLocalPermission(): Promise<Result<PermissionStatus>> {
  const blocked = platformGuard();
  if (blocked) return { ok: false, error: blocked };
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.status === 'granted') return ok('granted' as const);
    const requested = await Notifications.requestPermissionsAsync();
    const status: PermissionStatus =
      requested.status === 'granted'
        ? 'granted'
        : requested.status === 'denied'
          ? 'denied'
          : 'undetermined';
    return ok(status);
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}

/**
 * Presents a local notification. `triggerSeconds <= 0` fires immediately.
 * The payload text is already translated by the caller; `data` carries
 * keys and opaque ids only.
 */
export async function presentLocalNotification(
  payload: PushNotificationPayload,
  triggerSeconds: number,
): Promise<Result<string>> {
  const blocked = platformGuard();
  if (blocked) return { ok: false, error: blocked };
  try {
    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: payload.title,
        body: payload.body,
        data: payload.data ?? {},
      },
      trigger:
        triggerSeconds > 0
          ? {
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
              seconds: triggerSeconds,
              repeats: false,
            }
          : null,
    });
    return ok(identifier);
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}

export async function cancelLocalNotification(notificationId: string): Promise<Result<void>> {
  const blocked = platformGuard();
  if (blocked) return { ok: false, error: blocked };
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    return ok(undefined);
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}
