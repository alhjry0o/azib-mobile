import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Badge, Button, Card, Icon, Text, type IconName } from '@/components/ui';
import type { InAppNotification } from '@/repositories/contracts/notification';
import { useTheme } from '@/theme';
import { normalizePriority, priorityLabelKey } from '../state/priority';
import { isNotificationCategoryKey } from '../state/preferences';

const CATEGORY_ICONS: Readonly<Record<string, IconName>> = {
  assistance: 'wallet',
  weddings: 'heart',
  marketplace: 'shoppingBag',
  jobs: 'users',
  volunteers: 'userCheck',
  learn: 'info',
  system: 'bell',
};

export interface NotificationCardProps {
  readonly notification: InAppNotification;
  readonly busy: boolean;
  readonly onOpen: (notification: InAppNotification) => void;
  readonly onMarkRead: (id: string) => void;
  readonly onDelete: (id: string) => void;
}

export function NotificationCard({
  notification,
  busy,
  onOpen,
  onMarkRead,
  onDelete,
}: NotificationCardProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const category = notification.category ?? 'system';
  const icon = CATEGORY_ICONS[category] ?? 'bell';
  const priority = normalizePriority(notification.priority);

  return (
    <Card
      style={{ gap: theme.spacing[2] }}
      testID={`notification-card-${notification.id}`}
    >
      <View style={[styles.row, { gap: theme.spacing[2] }]}>
        <Icon name={icon} size={18} color={theme.colors.text.secondary} />
        <Text variant="bodyStrong" style={styles.grow}>
          {t(notification.titleKey)}
        </Text>
        {notification.read ? null : (
          <Badge
            variant="accent"
            size="sm"
            label={t('common:notifications.unread')}
            testID={`notification-unread-${notification.id}`}
          />
        )}
      </View>
      <Text variant="body" color="secondary">
        {t(notification.bodyKey, notification.bodyParams ?? {})}
      </Text>
      <View style={[styles.row, { gap: theme.spacing[2] }]}>
        {isNotificationCategoryKey(category) ? (
          <Badge
            variant="neutral"
            size="sm"
            label={t(`common:notifications.categories.${category}`)}
          />
        ) : null}
        {priority === 'high' || priority === 'urgent' ? (
          <Badge
            variant={priority === 'urgent' ? 'danger' : 'warning'}
            size="sm"
            label={t(priorityLabelKey(priority))}
            testID={`notification-priority-${notification.id}`}
          />
        ) : null}
      </View>
      <Button
        variant="secondary"
        size="sm"
        label={t('common:notifications.open')}
        onPress={() => onOpen(notification)}
        testID={`notification-open-${notification.id}`}
      />
      {notification.read ? null : (
        <Button
          variant="ghost"
          size="sm"
          loading={busy}
          label={t('common:notifications.markRead')}
          onPress={() => onMarkRead(notification.id)}
          testID={`notification-read-${notification.id}`}
        />
      )}
      <Button
        variant="ghost"
        size="sm"
        leftIcon="x"
        loading={busy}
        label={t('common:notifications.delete')}
        onPress={() => onDelete(notification.id)}
        testID={`notification-delete-${notification.id}`}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  grow: { flex: 1 },
});
