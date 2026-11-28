import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Badge,
  Banner,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Skeleton,
  Text,
  Textarea,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useTheme } from '@/theme';
import { TaskStatusBadge } from '../components/TaskStatusBadge';
import { VolunteerScaffold } from '../components/VolunteerScaffold';
import { useVolunteerTask } from '../hooks/use-volunteer-task';

export function VolunteerTaskScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const format = useHomeFormatters();
  const params = useLocalSearchParams<{ taskId?: string }>();
  const taskId = params.taskId ?? '';
  const detail = useVolunteerTask(taskId);
  const [report, setReport] = useState('');

  const data = detail.data;
  const task = data?.task ?? null;

  return (
    <VolunteerScaffold
      testID="volunteer-task-screen"
      title={t('marketplace:volunteers.task.title')}
      subtitle={t('marketplace:volunteers.task.subtitle')}
      backTo={ROUTES.volunteers.root}
      notConnectedRetry={detail.refetch}
    >
      {detail.isLoading ? <Skeleton variant="rect" height={140} /> : null}
      {detail.error ? (
        <ErrorState
          title={t('marketplace:volunteers.board.errorTitle')}
          description={t('marketplace:volunteers.task.notFoundDescription')}
          onRetry={detail.refetch}
          testID="volunteer-task-error"
        />
      ) : null}
      {data && !data.isAssignee ? (
        <EmptyState
          icon="shield"
          title={t('marketplace:volunteers.task.notAssignee')}
          description={t('marketplace:volunteers.task.notAssigneeDescription')}
          testID="volunteer-task-forbidden"
        />
      ) : null}

      {task ? (
        <>
          <Card style={{ gap: theme.spacing[2] }} testID="volunteer-task-card">
            <Text variant="h2">{t(task.titleKey)}</Text>
            <TaskStatusBadge
              source="volunteer"
              status={task.status}
              testID="volunteer-task-status"
            />
            <Text variant="caption" color="secondary">
              {t(`marketplace:volunteers.kinds.${task.kind}`)}
            </Text>
            <Text variant="caption" color="secondary" testID="volunteer-task-area">
              {t(`profile:locations.${task.governorateId}`)}
            </Text>
            {task.acceptedAt ? (
              <Text variant="caption" color="secondary">
                {t('marketplace:volunteers.task.acceptedAt', {
                  date: format.date(task.acceptedAt),
                })}
              </Text>
            ) : null}
            {task.dataOrigin === 'demo' ? (
              <Badge variant="demo" size="sm" label={t('marketplace:volunteers.demo.badge')} />
            ) : null}
          </Card>

          <Banner
            variant="info"
            message={t('marketplace:volunteers.task.ratingPrivateNote')}
            testID="volunteer-task-rating-private"
          />

          {detail.actionError ? (
            <Banner
              variant="error"
              message={t('marketplace:volunteers.errors.notAssigned')}
              testID="volunteer-task-action-error"
            />
          ) : null}

          {task.status === 'accepted' ? (
            <Card style={{ gap: theme.spacing[3] }} testID="volunteer-task-report-form">
              <Text variant="h3">{t('marketplace:volunteers.task.report')}</Text>
              <Textarea
                testID="volunteer-task-report"
                label={t('marketplace:volunteers.task.report')}
                required
                helpText={t('marketplace:volunteers.task.reportHelp')}
                value={report}
                onChangeText={setReport}
                minHeight={110}
              />
              {detail.reportError ? (
            <Text variant="caption" color="accent" testID="volunteer-task-report-error">
              {t(detail.reportError)}
            </Text>
          ) : null}
              
              <Button
                fullWidth
                loading={detail.busy}
                label={t('marketplace:volunteers.task.submit')}
                onPress={() => {
                  void detail.complete(report);
                }}
                testID="volunteer-task-submit"
              />
            </Card>
          ) : null}

          {task.report ? (
            <Card style={{ gap: theme.spacing[2] }} testID="volunteer-task-report-saved">
              <Text variant="h3">{t('marketplace:volunteers.task.reportSaved')}</Text>
              <Text variant="body" color="secondary">
                {task.report}
              </Text>
              {task.completedAt ? (
                <Text variant="caption" color="secondary">
                  {t('marketplace:volunteers.task.completedAt', {
                    date: format.date(task.completedAt),
                  })}
                </Text>
              ) : null}
            </Card>
          ) : null}

          {task.status === 'assigned' ? (
            <Text variant="body" color="secondary" testID="volunteer-task-needs-accept">
              {t('marketplace:volunteers.task.acceptFirst')}
            </Text>
          ) : null}
          <View style={{ height: theme.spacing[4] }} />
        </>
      ) : null}
    </VolunteerScaffold>
  );
}
