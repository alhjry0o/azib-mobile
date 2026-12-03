import { useCallback, useMemo, useState } from 'react';
import type { AppError } from '@/core/errors';
import { useProviderContainer } from '@/providers';
import { useSettingsStore } from '@/stores';
import type { NotificationChannel, QuietHoursPrefs } from '@/stores/settings.store';
import { pushAvailability } from '@/providers/adapters/expo-notifications';
import {
  NOTIFICATION_CATEGORIES,
  categoryEnabled,
  type NotificationCategoryKey,
} from '../state/preferences';
import { parseHoursMinutes } from '../state/quiet-hours';

export interface NotificationPreferencesApi {
  readonly masterEnabled: boolean;
  readonly categories: readonly NotificationCategoryKey[];
  readonly quiet: QuietHoursPrefs;
  readonly quietValid: boolean;
  readonly pushAvailable: false;
  readonly pushReasonKey: string;
  readonly busy: boolean;
  readonly error: AppError | null;
  isEnabled(category: NotificationCategoryKey): boolean;
  channelValue(category: NotificationCategoryKey, channel: NotificationChannel): boolean;
  setMaster(value: boolean): void;
  setCategory(category: NotificationCategoryKey, value: boolean): void;
  setChannel(category: NotificationCategoryKey, channel: NotificationChannel, value: boolean): void;
  setQuiet(patch: Partial<QuietHoursPrefs>): void;
  requestLocalPermission(): Promise<void>;
}

export function useNotificationPreferences(): NotificationPreferencesApi {
  const container = useProviderContainer();
  const master = useSettingsStore((s) => s.notifications);
  const channels = useSettingsStore((s) => s.notificationChannels);
  const extra = useSettingsStore((s) => s.notificationExtraCategories);
  const quiet = useSettingsStore((s) => s.quietHours);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);
  const setNotificationCategory = useSettingsStore((s) => s.setNotificationCategory);
  const setNotificationExtraCategory = useSettingsStore((s) => s.setNotificationExtraCategory);
  const setNotificationChannel = useSettingsStore((s) => s.setNotificationChannel);
  const setQuietHours = useSettingsStore((s) => s.setQuietHours);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  const availability = useMemo(() => pushAvailability(), []);
  const quietValid =
    parseHoursMinutes(quiet.from) !== null && parseHoursMinutes(quiet.to) !== null;

  const isEnabled = useCallback(
    (category: NotificationCategoryKey): boolean =>
      categoryEnabled({
        master,
        channels,
        extra,
        quiet,
        category,
        priority: 'normal',
        minutes: 0,
      }),
    [master, channels, extra, quiet],
  );

  const channelValue = useCallback(
    (category: NotificationCategoryKey, channel: NotificationChannel): boolean => {
      const stored = channels[category];
      if (channel === 'inApp') return stored?.inApp ?? true;
      return stored?.push ?? false;
    },
    [channels],
  );

  const setCategory = useCallback(
    (category: NotificationCategoryKey, value: boolean) => {
      if (category === 'assistance' || category === 'weddings' || category === 'marketplace') {
        setNotificationCategory(category, value);
        return;
      }
      setNotificationExtraCategory(category, value);
    },
    [setNotificationCategory, setNotificationExtraCategory],
  );

  const requestLocalPermission = useCallback(async (): Promise<void> => {
    setBusy(true);
    setError(null);
    const result = await container.providers.notification.requestPermission();
    if (!result.ok) setError(result.error);
    setBusy(false);
  }, [container]);

  return {
    masterEnabled: master.enabled,
    categories: NOTIFICATION_CATEGORIES,
    quiet,
    quietValid,
    pushAvailable: availability.available,
    pushReasonKey: availability.reasonKey,
    busy,
    error,
    isEnabled,
    channelValue,
    setMaster: setNotificationsEnabled,
    setCategory,
    setChannel: setNotificationChannel,
    setQuiet: setQuietHours,
    requestLocalPermission,
  };
}
