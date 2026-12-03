// NotificationProvider contract. Push + local notifications.
// Backed by an in-memory log in demo, by Expo Notifications in backend (P16).
import type { Result } from '@/core/result';
import type { ProviderBase } from '../types';

export interface PushNotificationPayload {
  readonly title: string;
  readonly body: string;
  readonly data?: Readonly<Record<string, unknown>>;
}

export type PermissionStatus = 'granted' | 'denied' | 'undetermined';

export interface NotificationProvider extends ProviderBase {
  readonly name: 'notification';
  requestPermission(): Promise<Result<PermissionStatus>>;
  scheduleLocal(payload: PushNotificationPayload, triggerSeconds: number): Promise<Result<string>>;
  cancelScheduled(notificationId: string): Promise<Result<void>>;
  /** P16.2 — present on the device now (or after N seconds). */
  presentLocal(payload: PushNotificationPayload, triggerSeconds: number): Promise<Result<string>>;
  /**
   * P16.2 — remote push token. The interface is ready; no build in this
   * repository can obtain one (Expo Go on Android has no push since SDK 53,
   * and FCM/APNs credentials are not configured). Returns NotConnected.
   */
  getPushToken(): Promise<Result<string>>;
}
