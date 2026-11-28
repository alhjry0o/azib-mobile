// ONE display component for BOTH sources (D-3). No shared domain logic.
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Badge, Button, Card, Text } from '@/components/ui';
import { useDirection } from '@/hooks';
import { useTheme } from '@/theme';
import type { TaskView } from '../state/task-view';
import { TaskStatusBadge } from './TaskStatusBadge';

export interface TaskCardProps {
  readonly task: TaskView;
  readonly busy: boolean;
  readonly onOpen: (task: TaskView) => void;
  readonly onAccept?: (taskId: string) => void;
  readonly onDecline?: (taskId: string) => void;
}

export function TaskCard({ task, busy, onOpen, onAccept, onDecline }: TaskCardProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isRTL } = useDirection();
  const isVolunteer = task.source === 'volunteer';
  const canDecide = isVolunteer && task.status === 'assigned';

  return (
    <Card style={{ gap: theme.spacing[2] }} testID={`task-card-${task.id}`}>
      <Text variant="bodyStrong">{t(task.titleKey)}</Text>
      <View
        style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row', gap: theme.spacing[2] }]}
      >
        <TaskStatusBadge
          source={task.source}
          status={task.status}
          testID={`task-status-${task.id}`}
        />
        <Badge
          variant={isVolunteer ? 'accent' : 'info'}
          size="sm"
          label={t(
            isVolunteer
              ? 'marketplace:volunteers.board.sourceVolunteer'
              : 'marketplace:volunteers.board.sourceAmbassador',
          )}
        />
      </View>
      <Text variant="caption" color="secondary">
        {t(task.kindKey)}
      </Text>
      <Text variant="caption" color="secondary" testID={`task-area-${task.id}`}>
        {t(`profile:locations.${task.governorateId}`)}
      </Text>
      {task.dataOrigin === 'demo' ? (
        <Badge variant="demo" size="sm" label={t('marketplace:volunteers.demo.badge')} />
      ) : null}
      {canDecide && onAccept ? (
        <Button
          size="sm"
          loading={busy}
          label={t('marketplace:volunteers.board.accept')}
          onPress={() => onAccept(task.id)}
          testID={`task-accept-${task.id}`}
        />
      ) : null}
      {canDecide && onDecline ? (
        <Button
          size="sm"
          variant="secondary"
          loading={busy}
          label={t('marketplace:volunteers.board.decline')}
          onPress={() => onDecline(task.id)}
          testID={`task-decline-${task.id}`}
        />
      ) : null}
      <Button
        size="sm"
        variant="ghost"
        label={t('marketplace:volunteers.board.open')}
        onPress={() => onOpen(task)}
        testID={`task-open-${task.id}`}
      />
      {!isVolunteer ? (
        <Text variant="caption" color="tertiary">
          {t('marketplace:volunteers.board.ambassadorHint')}
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexWrap: 'wrap' },
});
