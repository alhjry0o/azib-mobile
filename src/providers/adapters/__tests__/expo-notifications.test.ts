import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import {
  FOREGROUND_NOTIFICATION_HANDLER,
  cancelLocalNotification,
  presentLocalNotification,
  pushAvailability,
  requestLocalPermission,
} from '../expo-notifications';

const mockSchedule = jest.fn(async (_request: unknown) => 'notif-1');
const mockCancel = jest.fn(async (_id: string) => undefined);
const mockGetPermissions = jest.fn(async () => ({ status: 'denied' }));
const mockRequestPermissions = jest.fn(async () => ({ status: 'granted' }));

jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('expo-device', () => ({ isDevice: true }));
jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { TIME_INTERVAL: 'timeInterval' },
  scheduleNotificationAsync: (request: unknown) => mockSchedule(request),
  cancelScheduledNotificationAsync: (id: string) => mockCancel(id),
  getPermissionsAsync: () => mockGetPermissions(),
  requestPermissionsAsync: () => mockRequestPermissions(),
  // Created INSIDE the factory: the boundary calls setNotificationHandler at
  // MODULE SCOPE, so an out-of-factory const is still in TDZ when the import runs.
  setNotificationHandler: jest.fn(),
}));

const payload = { title: 'Title', body: 'Body', data: { deepLink: '/learn' } };

describe('expo-notifications boundary', () => {
  beforeEach(() => {
    (Platform as { OS: string }).OS = 'ios';
    mockSchedule.mockClear();
    mockCancel.mockClear();
    mockGetPermissions.mockClear();
    mockRequestPermissions.mockClear();
    // mockSetHandler is NOT cleared: it fires once at module import (#109).
  });

  it('configures foreground presentation at module scope (#109)', () => {
    expect(Notifications.setNotificationHandler).toHaveBeenCalledWith(
      FOREGROUND_NOTIFICATION_HANDLER,
    );
  });

  it('states honestly that remote push is unavailable', () => {
    const availability = pushAvailability();
    expect(availability.available).toBe(false);
    expect(availability.reasonKey).toBe('common:notifications.preferences.pushRequirements');
  });

  it('presents immediately with a null trigger', async () => {
    const result = await presentLocalNotification(payload, 0);
    expect(result.ok).toBe(true);
    const request = mockSchedule.mock.calls[0]?.[0] as { trigger: unknown };
    expect(request.trigger).toBeNull();
  });

  it('uses a time-interval trigger for a delayed presentation', async () => {
    await presentLocalNotification(payload, 30);
    const request = mockSchedule.mock.calls[0]?.[0] as {
      trigger: { type: string; seconds: number; repeats: boolean } | null;
    };
    expect(request.trigger?.seconds).toBe(30);
    expect(request.trigger?.repeats).toBe(false);
  });

  it('refuses on web before touching the native module', async () => {
    (Platform as { OS: string }).OS = 'web';
    const result = await presentLocalNotification(payload, 0);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('NotConnected');
    expect(mockSchedule).not.toHaveBeenCalled();
  });

  it('requests permission only when not already granted', async () => {
    const granted = await requestLocalPermission();
    expect(granted.ok).toBe(true);
    if (granted.ok) expect(granted.value).toBe('granted');
    expect(mockRequestPermissions).toHaveBeenCalledTimes(1);
  });

  it('surfaces a native failure instead of pretending success', async () => {
    mockSchedule.mockImplementationOnce(async () => {
      throw new Error('native failed');
    });
    const result = await presentLocalNotification(payload, 0);
    expect(result.ok).toBe(false);
  });

  it('cancels a scheduled notification', async () => {
    const result = await cancelLocalNotification('notif-1');
    expect(result.ok).toBe(true);
    expect(mockCancel).toHaveBeenCalledWith('notif-1');
  });
});
