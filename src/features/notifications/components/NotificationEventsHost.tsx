// Renders nothing. Mounts the ONE bus subscription for the whole app.
// Placed once inside the providers tree (app/_layout.tsx).
// Backend mode never subscribes: no demo notifications are created or shown.
import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useProviderContainer } from '@/providers';
import { useSettingsStore } from '@/stores';
import type { DeliveryPreferences } from '../services/notification-service';
import { startNotificationEvents } from '../services/event-subscription';

export function NotificationEventsHost() {
  const container = useProviderContainer();
  const { t } = useTranslation();
  const master = useSettingsStore((s) => s.notifications);
  const channels = useSettingsStore((s) => s.notificationChannels);
  const extra = useSettingsStore((s) => s.notificationExtraCategories);
  const quiet = useSettingsStore((s) => s.quietHours);

  const isDemo = container.mode === 'demo';

  const deps = useMemo(
    () => ({
      notifications: container.repositories.notifications,
      provider: container.notification,
    }),
    [container],
  );

  const prefs = useMemo<DeliveryPreferences>(
    () => ({ master, channels, extra, quiet }),
    [master, channels, extra, quiet],
  );

  // A ref keeps preferences fresh without re-subscribing on every change.
  const prefsRef = useRef(prefs);
  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  useEffect(() => {
    if (!isDemo) return;
    return startNotificationEvents(deps, () => prefsRef.current, (key, params) =>
      params ? t(key, { ...params }) : t(key),
    );
  }, [deps, t, isDemo]);

  return null;
}
