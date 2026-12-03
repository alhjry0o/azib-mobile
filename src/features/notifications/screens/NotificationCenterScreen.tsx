import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge, Button, EmptyState, ErrorState, Skeleton, Text } from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import type { InAppNotification } from '@/repositories/contracts/notification';
import { useShellStore } from '@/stores';
import { useTheme } from '@/theme';
import { NotificationCard } from '../components/NotificationCard';
import { NotificationScaffold } from '../components/NotificationScaffold';
import { useNotifications } from '../hooks/use-notifications';
import { notificationErrorKey, safeDeepLink } from '../services/notification-service';

export function NotificationCenterScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const openDialog = useShellStore((s) => s.openDialog);
  const center = useNotifications();

  const open = (notification: InAppNotification): void => {
    const link = safeDeepLink(notification);
    void center.markRead(notification.id);
    if (link) router.push(href(link));
  };

  const confirmDelete = (id: string): void => {
    openDialog({
      title: t('common:notifications.deleteConfirmTitle'),
      description: t('common:notifications.deleteConfirmDescription'),
      confirmLabel: t('common:notifications.deleteConfirm'),
      cancelLabel: t('common:buttons.cancel'),
      destructive: true,
      onConfirm: () => {
        void center.remove(id);
      },
    });
  };

  return (
    <NotificationScaffold
      testID="notifications-screen"
      title={t('common:notifications.title')}
      subtitle={t('common:notifications.subtitle')}
      backTo={ROUTES.tabs.home}
      notConnectedRetry={center.refetch}
    >
      <View style={{ gap: theme.spacing[2] }}>
        <Badge
          variant={center.unread > 0 ? 'accent' : 'neutral'}
          size="sm"
          label={t('common:notifications.unreadCount', { count: center.unread })}
          testID="notifications-unread-count"
        />
        <Button
          variant="secondary"
          fullWidth
          leftIcon="settings"
          label={t('common:notifications.preferences.title')}
          onPress={() => router.push(href(ROUTES.notifications.preferences))}
          testID="notifications-open-preferences"
        />
      </View>

      {center.actionError ? (
        <Text variant="caption" color="accent" testID="notifications-action-error">
          {t(notificationErrorKey(center.actionError))}
        </Text>
      ) : null}
      {center.isLoading ? <Skeleton variant="rect" height={120} /> : null}
      {center.error ? (
        <ErrorState
          title={t('common:notifications.errorTitle')}
          description={t('common:notifications.errorDescription')}
          onRetry={center.refetch}
          testID="notifications-error"
        />
      ) : null}
      {!center.isLoading && !center.error && center.groups.length === 0 ? (
        <EmptyState
          icon="bell"
          title={t('common:notifications.empty')}
          description={t('common:notifications.emptyDescription')}
          testID="notifications-empty"
        />
      ) : null}

      {center.groups.map((group) => (
        <View key={group.bucket} style={{ gap: theme.spacing[2] }}>
          <Text variant="h3" testID={`notifications-group-${group.bucket}`}>
            {t(group.labelKey)}
          </Text>
          {group.items.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              busy={center.busy}
              onOpen={open}
              onMarkRead={(id) => {
                void center.markRead(id);
              }}
              onDelete={confirmDelete}
            />
          ))}
        </View>
      ))}
    </NotificationScaffold>
  );
}
