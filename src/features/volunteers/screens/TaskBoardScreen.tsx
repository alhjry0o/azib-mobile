import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import {
  Banner,
  Button,
  Chip,
  EmptyState,
  ErrorState,
  NotConnectedState,
  Screen,
  Select,
  Skeleton,
  Switch,
  Text,
} from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { childrenOf } from '@/features/profile/locations';
import { useProviderContainer } from '@/providers';
import { useTheme } from '@/theme';
import { TaskCard } from '../components/TaskCard';
import { useTaskBoard } from '../hooks/use-task-board';
import type { TaskSource, TaskView } from '../state/task-view';

export function TaskBoardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const container = useProviderContainer();
  const board = useTaskBoard();

  const governorates = useMemo(
    () => childrenOf(null).map((g) => ({ value: g.id, label: t(g.nameKey) })),
    [t],
  );

  const openTask = (task: TaskView): void => {
    if (task.source === 'volunteer') {
      router.push(href(ROUTES.volunteers.task(task.id)));
      return;
    }
    router.push(href(ROUTES.partners.ambassador));
  };

  if (container.mode !== 'demo') {
    return (
      <Screen testID="volunteers-screen" style={{ justifyContent: 'center' }}>
        <NotConnectedState
          title={t('marketplace:volunteers.board.notConnected')}
          description={t('marketplace:volunteers.board.notConnectedDescription')}
          onRetry={board.refetch}
        />
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      testID="volunteers-screen"
      contentStyle={{ gap: theme.spacing[4], paddingBottom: theme.spacing[12] }}
    >
      <Text variant="h1" style={{ marginTop: theme.spacing[4] }}>
        {t('marketplace:volunteers.board.title')}
      </Text>
      <Text variant="body" color="secondary">
        {t('marketplace:volunteers.board.subtitle')}
      </Text>
      <Banner
        variant="info"
        message={t('marketplace:volunteers.register.privacyNote')}
        testID="volunteers-privacy-note"
      />

      <Button
        fullWidth
        leftIcon="userCheck"
        label={t('marketplace:volunteers.register.title')}
        onPress={() => router.push(href(ROUTES.volunteers.register))}
        testID="volunteers-open-register"
      />

      <Select
        testID="volunteers-region"
        label={t('marketplace:volunteers.board.region')}
        value={board.filters.governorateId}
        options={governorates}
        onChange={(value) => board.setFilters({ ...board.filters, governorateId: value })}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: theme.spacing[2] }}
        testID="volunteers-sources"
      >
        <Chip
          label={t('marketplace:volunteers.board.all')}
          selected={board.filters.source === null}
          onPress={() => board.setFilters({ ...board.filters, source: null })}
          testID="volunteers-source-all"
        />
        {(['volunteer', 'ambassador'] as readonly TaskSource[]).map((source) => (
          <Chip
            key={source}
            label={t(
              source === 'volunteer'
                ? 'marketplace:volunteers.board.sourceVolunteer'
                : 'marketplace:volunteers.board.sourceAmbassador',
            )}
            selected={board.filters.source === source}
            onPress={() => board.setFilters({ ...board.filters, source })}
            testID={`volunteers-source-${source}`}
          />
        ))}
      </ScrollView>
      <Switch
        value={board.filters.actionableOnly}
        onValueChange={(value) => board.setFilters({ ...board.filters, actionableOnly: value })}
        label={t('marketplace:volunteers.board.actionableOnly')}
        labelFirst
        testID="volunteers-actionable-only"
      />
      <Button
        variant="ghost"
        size="sm"
        label={t('marketplace:volunteers.board.clearFilters')}
        onPress={board.clearFilters}
        testID="volunteers-clear-filters"
      />

      {board.actionError ? (
        <Banner
          variant="error"
          message={t('marketplace:volunteers.errors.notAssigned')}
          testID="volunteers-action-error"
        />
      ) : null}
      {board.isLoading ? <Skeleton variant="rect" height={120} /> : null}
      {board.error ? (
        <ErrorState
          title={t('marketplace:volunteers.board.errorTitle')}
          description={t('marketplace:volunteers.board.errorDescription')}
          onRetry={board.refetch}
          testID="volunteers-error"
        />
      ) : null}
      {!board.isLoading && !board.error && board.rows.length === 0 ? (
        <EmptyState
          icon="userCheck"
          title={t('marketplace:volunteers.board.empty')}
          description={t('marketplace:volunteers.board.emptyDescription')}
          action={{
            label: t('marketplace:volunteers.register.title'),
            onPress: () => router.push(href(ROUTES.volunteers.register)),
          }}
          testID="volunteers-empty"
        />
      ) : null}

      <View style={{ gap: theme.spacing[3] }}>
        {board.rows.map((task) => (
          <TaskCard
            key={`${task.source}-${task.id}`}
            task={task}
            busy={board.busy}
            onOpen={openTask}
            onAccept={(taskId) => {
              void board.accept(taskId);
            }}
            onDecline={(taskId) => {
              void board.decline(taskId);
            }}
          />
        ))}
      </View>
      <Text variant="caption" color="secondary" align="center">
        {t('marketplace:volunteers.demo.notice')}
      </Text>
    </Screen>
  );
}
