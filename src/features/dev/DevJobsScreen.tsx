// Demo-only Jobs & Volunteers simulator. Runs the SAME services the staff
// console will use in P17. It ASSIGNS volunteer tasks and REVIEWS them with the
// two-axis staff rating — otherwise no path exists to complete the flow.
import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import {
  Badge,
  Banner,
  Button,
  Card,
  ListItem,
  NotConnectedState,
  Screen,
  SegmentedControl,
  Text,
  TextInput,
} from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { useProviderContainer } from '@/providers';
import type { Result } from '@/core/result';
import type { Job } from '@/repositories/contracts/job';
import type { JobReport } from '@/repositories/contracts/job-engagement';
import type { Volunteer } from '@/repositories/contracts/volunteer';
import type {
  VolunteerTask,
  VolunteerTaskKind,
} from '@/repositories/contracts/volunteer-task';
import { useTheme } from '@/theme';
import { expireJob, reviewJob } from '../jobs/services/job-service';
import { resolveJobReport } from '../jobs/services/engagement-service';
import { DEFAULT_JOB_LIMITS } from '../jobs/state/limits';
import { JobStatusBadge } from '../jobs/components/JobBadges';
import { assignTask, cancelTask, reviewTask } from '../volunteers/services/task-service';
import { readTaskRatingForStaff } from '../volunteers/state/rating';
import { skillLabelKey } from '../volunteers/state/skill-label';
import { TaskStatusBadge } from '../volunteers/components/TaskStatusBadge';

const KINDS: readonly VolunteerTaskKind[] = [
  'donation_delivery',
  'wedding_coordination',
  'partner_visits',
];
const KIND_TITLES: Readonly<Record<VolunteerTaskKind, string>> = {
  donation_delivery: 'marketplace:volunteers.tasks.delivery',
  wedding_coordination: 'marketplace:volunteers.tasks.wedding',
  partner_visits: 'marketplace:volunteers.tasks.partnerVisit',
};
const SCORES = ['1', '2', '3', '4', '5'] as const;
type ScoreChoice = (typeof SCORES)[number];

export function DevJobsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const container = useProviderContainer();
  const client = useQueryClient();
  const [volunteerId, setVolunteerId] = useState<string | null>(null);
  const [timeliness, setTimeliness] = useState<ScoreChoice>('4');
  const [completion, setCompletion] = useState<ScoreChoice>('5');
  const [ratingNote, setRatingNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const jobDeps = useMemo(
    () => ({ jobs: container.repositories.jobs, audit: container.repositories.audit }),
    [container],
  );
  const reportDeps = useMemo(
    () => ({
      engagement: container.repositories.jobEngagement,
      audit: container.repositories.audit,
    }),
    [container],
  );
  const volunteerDeps = useMemo(
    () => ({
      volunteers: container.repositories.volunteers,
      tasks: container.repositories.volunteerTasks,
      audit: container.repositories.audit,
    }),
    [container],
  );

  const jobsQuery = useQuery({
    queryKey: ['dev', 'jobs', 'items', container.mode],
    enabled: container.mode === 'demo',
    staleTime: 3_000,
    queryFn: async (): Promise<Result<readonly Job[]>> => {
      const listed = await container.repositories.jobs.list({ limit: 50 });
      if (!listed.ok) return listed;
      return { ok: true, value: listed.value.items };
    },
  });

  const volunteersQuery = useQuery({
    queryKey: ['dev', 'jobs', 'volunteers', container.mode],
    enabled: container.mode === 'demo',
    staleTime: 3_000,
    queryFn: async (): Promise<Result<readonly Volunteer[]>> => {
      const listed = await container.repositories.volunteers.list({ limit: 50 });
      if (!listed.ok) return listed;
      return { ok: true, value: listed.value.items };
    },
  });

  const tasksQuery = useQuery({
    queryKey: ['dev', 'jobs', 'tasks', container.mode],
    enabled: container.mode === 'demo',
    staleTime: 3_000,
    queryFn: async (): Promise<Result<readonly VolunteerTask[]>> => {
      const listed = await container.repositories.volunteerTasks.list({ limit: 50 });
      if (!listed.ok) return listed;
      return { ok: true, value: listed.value.items };
    },
  });

  const reportsQuery = useQuery({
    queryKey: ['dev', 'jobs', 'reports', container.mode],
    enabled: container.mode === 'demo',
    staleTime: 3_000,
    queryFn: () => container.repositories.jobEngagement.listReports({ limit: 20 }),
  });

  const refresh = useCallback(async (): Promise<void> => {
    await client.invalidateQueries({ queryKey: ['dev'] });
    await client.invalidateQueries({ queryKey: ['jobs'] });
    await client.invalidateQueries({ queryKey: ['volunteers'] });
  }, [client]);

  const settle = useCallback(
    async (run: () => Promise<Result<unknown>>): Promise<void> => {
      setBusy(true);
      setMessage(null);
      setFailure(null);
      const result = await run();
      if (result.ok) setMessage(t('marketplace:volunteers.dev.applied'));
      else setFailure(t('marketplace:volunteers.errors.noPermission'));
      await refresh();
      setBusy(false);
    },
    [refresh, t],
  );

  if (container.mode !== 'demo') {
    return (
      <Screen testID="dev-jobs-screen" style={styles.center}>
        <NotConnectedState
          title={t('marketplace:volunteers.dev.notDemo')}
          description={t('marketplace:volunteers.board.notConnectedDescription')}
        />
      </Screen>
    );
  }

  const jobs = jobsQuery.data?.ok ? jobsQuery.data.value : [];
  const volunteers = volunteersQuery.data?.ok ? volunteersQuery.data.value : [];
  const tasks = tasksQuery.data?.ok ? tasksQuery.data.value : [];
  const reports = reportsQuery.data?.ok ? reportsQuery.data.value.items : [];
  const selected = volunteers.find((v) => v.userId === volunteerId) ?? null;

  return (
    <Screen
      scroll
      testID="dev-jobs-screen"
      contentStyle={{ gap: theme.spacing[4], paddingBottom: theme.spacing[10] }}
    >
      <Button
        variant="ghost"
        size="sm"
        leftIcon="arrowLeft"
        label={t('common:buttons.back')}
        onPress={() => router.replace(href(ROUTES.dev))}
        testID="dev-jobs-back"
        style={styles.back}
      />
      <Text variant="h1">{t('marketplace:volunteers.dev.title')}</Text>
      <Badge variant="demo" label={t('marketplace:volunteers.demo.badge')} />
      <Text variant="body" color="secondary">
        {t('marketplace:volunteers.dev.subtitle')}
      </Text>

      {message ? <Banner variant="info" message={message} testID="dev-jobs-message" /> : null}
      {failure ? <Banner variant="error" message={failure} testID="dev-jobs-error" /> : null}

      <Text variant="h3">{t('marketplace:volunteers.dev.jobsTitle')}</Text>
      {jobs.length === 0 ? (
        <Text variant="body" color="secondary" testID="dev-jobs-items-empty">
          {t('marketplace:volunteers.dev.jobsEmpty')}
        </Text>
      ) : (
        jobs.map((job) => (
          <Card key={job.id} style={{ gap: theme.spacing[2] }} testID={`dev-job-${job.id}`}>
            <Text variant="bodyStrong">{job.title ?? t(job.titleKey)}</Text>
            <JobStatusBadge status={job.status} />
            {job.status === 'pending_review' ? (
              <>
                <Button
                  size="sm"
                  loading={busy}
                  label={t('marketplace:volunteers.dev.approveJob')}
                  onPress={() => {
                    void settle(() =>
                      reviewJob(
                        jobDeps,
                        job.id,
                        'admin',
                        'dev-moderator',
                        'open',
                        DEFAULT_JOB_LIMITS,
                        new Date(),
                      ),
                    );
                  }}
                  testID={`dev-job-approve-${job.id}`}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  loading={busy}
                  label={t('marketplace:volunteers.dev.rejectJob')}
                  onPress={() => {
                    void settle(() =>
                      reviewJob(
                        jobDeps,
                        job.id,
                        'admin',
                        'dev-moderator',
                        'rejected',
                        DEFAULT_JOB_LIMITS,
                        new Date(),
                        'marketplace:volunteers.dev.rejectReason',
                      ),
                    );
                  }}
                  testID={`dev-job-reject-${job.id}`}
                />
              </>
            ) : null}
            {job.status === 'open' ? (
              <Button
                size="sm"
                variant="ghost"
                loading={busy}
                label={t('marketplace:volunteers.dev.expireJob')}
                onPress={() => {
                  void settle(() => expireJob(jobDeps, job.id, 'dev-system'));
                }}
                testID={`dev-job-expire-${job.id}`}
              />
            ) : null}
          </Card>
        ))
      )}

      <Text variant="h3">{t('marketplace:volunteers.dev.volunteersTitle')}</Text>
      {volunteers.length === 0 ? (
        <Text variant="body" color="secondary" testID="dev-jobs-volunteers-empty">
          {t('marketplace:volunteers.dev.volunteersEmpty')}
        </Text>
      ) : (
        volunteers.map((volunteer) => (
          <ListItem
            key={volunteer.id}
            variant="card"
            title={t(skillLabelKey(volunteer.skillKey))}
            subtitle={volunteer.userId}
            onPress={() => setVolunteerId(volunteer.userId)}
            testID={`dev-volunteer-${volunteer.userId}`}
          />
        ))
      )}

      {selected ? (
        <Card style={{ gap: theme.spacing[2] }} testID="dev-jobs-assign">
          <Text variant="h3">{t('marketplace:volunteers.dev.assignTask')}</Text>
          {KINDS.map((kind) => (
            <Button
              key={kind}
              size="sm"
              loading={busy}
              label={t(`marketplace:volunteers.kinds.${kind}`)}
              onPress={() => {
                void settle(() =>
                  assignTask(
                    volunteerDeps,
                    'admin',
                    'dev-admin',
                    selected.userId,
                    kind,
                    selected.governorateIds?.[0] ?? 'sanaa',
                    KIND_TITLES[kind],
                  ),
                );
              }}
              testID={`dev-assign-${kind}`}
            />
          ))}
        </Card>
      ) : null}

      <Text variant="h3">{t('marketplace:volunteers.dev.tasksTitle')}</Text>
      {tasks.length === 0 ? (
        <Text variant="body" color="secondary" testID="dev-jobs-tasks-empty">
          {t('marketplace:volunteers.dev.tasksEmpty')}
        </Text>
      ) : (
        tasks.map((task) => {
          const rating = readTaskRatingForStaff(task, 'admin');
          const value = rating.ok ? rating.value : null;
          return (
            <Card key={task.id} style={{ gap: theme.spacing[2] }} testID={`dev-task-${task.id}`}>
              <Text variant="bodyStrong">{t(task.titleKey)}</Text>
              <TaskStatusBadge source="volunteer" status={task.status} />
              {task.report ? (
                <Text variant="caption" color="secondary">
                  {task.report}
                </Text>
              ) : null}
              {task.status === 'assigned' || task.status === 'accepted' ? (
                <Button
                  size="sm"
                  variant="ghost"
                  loading={busy}
                  label={t('marketplace:volunteers.dev.cancelTask')}
                  onPress={() => {
                    void settle(() =>
                      cancelTask(
                        volunteerDeps,
                        task.id,
                        'admin',
                        'dev-admin',
                        new Date(),
                        'marketplace:volunteers.dev.cancelReason',
                      ),
                    );
                  }}
                  testID={`dev-task-cancel-${task.id}`}
                />
              ) : null}
              {task.status === 'completed' ? (
                <View style={{ gap: theme.spacing[2] }}>
                  <Text variant="captionStrong" color="secondary">
                    {t('marketplace:volunteers.rating.timeliness')}
                  </Text>
                  <SegmentedControl<ScoreChoice>
                    segments={SCORES.map((s) => ({ value: s, label: s }))}
                    value={timeliness}
                    onChange={setTimeliness}
                    size="sm"
                    testID={`dev-task-timeliness-${task.id}`}
                  />
                  <Text variant="captionStrong" color="secondary">
                    {t('marketplace:volunteers.rating.completion')}
                  </Text>
                  <SegmentedControl<ScoreChoice>
                    segments={SCORES.map((s) => ({ value: s, label: s }))}
                    value={completion}
                    onChange={setCompletion}
                    size="sm"
                    testID={`dev-task-completion-${task.id}`}
                  />
                  <TextInput
                    testID={`dev-task-note-${task.id}`}
                    label={t('marketplace:volunteers.rating.note')}
                    value={ratingNote}
                    onChangeText={setRatingNote}
                  />
                  <Button
                    size="sm"
                    loading={busy}
                    label={t('marketplace:volunteers.dev.reviewTask')}
                    onPress={() => {
                      void settle(() =>
                        reviewTask(
                          volunteerDeps,
                          task.id,
                          'admin',
                          'dev-admin',
                          Number.parseInt(timeliness, 10),
                          Number.parseInt(completion, 10),
                          ratingNote.trim().length > 0 ? ratingNote.trim() : null,
                          new Date(),
                        ),
                      );
                    }}
                    testID={`dev-task-review-${task.id}`}
                  />
                </View>
              ) : null}
              {value ? (
                <Text variant="caption" color="secondary" testID={`dev-task-rating-${task.id}`}>
                  {t('marketplace:volunteers.rating.summary', {
                    timeliness: value.timeliness,
                    completion: value.completion,
                  })}
                </Text>
              ) : null}
            </Card>
          );
        })
      )}

      <Text variant="h3">{t('marketplace:volunteers.dev.reportsTitle')}</Text>
      {reports.length === 0 ? (
        <Text variant="body" color="secondary" testID="dev-jobs-reports-empty">
          {t('marketplace:volunteers.dev.reportsEmpty')}
        </Text>
      ) : (
        reports.map((report: JobReport) => (
          <Card
            key={report.id}
            style={{ gap: theme.spacing[2] }}
            testID={`dev-job-report-${report.id}`}
          >
            <Text variant="bodyStrong">{t(report.reasonKey)}</Text>
            {report.status === 'open' ? (
              <Button
                size="sm"
                loading={busy}
                label={t('marketplace:volunteers.dev.resolveReport')}
                onPress={() => {
                  void settle(() =>
                    resolveJobReport(reportDeps, report.id, 'admin', 'dev-moderator', 'resolved'),
                  );
                }}
                testID={`dev-job-report-resolve-${report.id}`}
              />
            ) : null}
          </Card>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { justifyContent: 'center' },
  back: { alignSelf: 'flex-start', marginTop: 8 },
});
