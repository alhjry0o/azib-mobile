import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Badge,
  Banner,
  Button,
  Card,
  DatePicker,
  ErrorState,
  SegmentedControl,
  Skeleton,
  Text,
} from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useTheme } from '@/theme';
import { ImpactScaffold } from '../components/ImpactScaffold';
import { MetricBars } from '../components/MetricBars';
import { MetricCard } from '../components/MetricCard';
import { useImpact } from '../hooks/use-impact';
import type { ImpactBucket } from '../state/demo-separation';

export function ImpactScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const format = useHomeFormatters();
  const impact = useImpact();
  const report = impact.report;

  return (
    <ImpactScaffold
      testID="impact-screen"
      title={t('learn:impact.screen.title')}
      subtitle={t('learn:impact.screen.subtitle')}
      backTo={ROUTES.tabs.home}
      notConnectedRetry={impact.refetch}
    >
      {impact.notConnected ? null : (
        <SegmentedControl<ImpactBucket>
          segments={[
            { value: 'demo', label: t('learn:impact.screen.bucketDemo') },
            { value: 'real', label: t('learn:impact.screen.bucketReal') },
          ]}
          value={impact.bucket}
          onChange={impact.setBucket}
          size="sm"
          testID="impact-bucket"
        />
      )}

      {report ? (
        <Banner
          variant={report.bucket === 'demo' ? 'warning' : 'info'}
          message={t(report.noticeKey)}
          testID="impact-bucket-notice"
        />
      ) : null}

      <Card style={{ gap: theme.spacing[3] }} testID="impact-period">
        <Text variant="h3">{t('learn:impact.screen.period')}</Text>
        <DatePicker
          testID="impact-from"
          label={t('learn:impact.screen.from')}
          value={impact.fromIso ? new Date(impact.fromIso) : null}
          onChange={(date) => impact.setFrom(date ? date.toISOString() : null)}
        />
        <DatePicker
          testID="impact-to"
          label={t('learn:impact.screen.to')}
          value={impact.toIso ? new Date(impact.toIso) : null}
          onChange={(date) => impact.setTo(date ? date.toISOString() : null)}
        />
        {impact.periodError ? (
          <Text variant="caption" color="accent" testID="impact-period-error">
            {t(impact.periodError)}
          </Text>
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          label={t('learn:impact.screen.clear')}
          onPress={impact.clearPeriod}
          testID="impact-clear-period"
        />
      </Card>

      {impact.isLoading ? <Skeleton variant="rect" height={140} /> : null}
      {impact.error ? (
        <ErrorState
          title={t('learn:impact.screen.errorTitle')}
          description={t('learn:impact.screen.errorDescription')}
          onRetry={impact.refetch}
          testID="impact-error"
        />
      ) : null}

      {report && !report.shown ? (
        <Banner
          variant="warning"
          message={t('learn:impact.backendNoDemo')}
          testID="impact-backend-no-demo"
        />
      ) : null}

      {report && report.shown ? (
        <>
          <Card style={{ gap: theme.spacing[3] }} testID="impact-chart">
            <Text variant="h3">{t('learn:impact.screen.chartTitle')}</Text>
            <MetricBars metrics={report.metrics} testID="impact-bars" />
          </Card>

          <View style={{ gap: theme.spacing[3] }}>
            {report.metrics.map((metric) => (
              <MetricCard key={metric.key} metric={metric} />
            ))}
          </View>

          <Card style={{ gap: theme.spacing[2] }} testID="impact-financial">
            <Text variant="h3">{t('learn:impact.screen.financialTitle')}</Text>
            {report.financial.metrics.map((metric) => (
              <View key={metric.key} style={{ gap: theme.spacing[1] }}>
                <Text variant="caption" color="secondary">
                  {t(metric.definitionKey)}
                </Text>
                {metric.count.kind === 'value' ? (
                  <Text variant="bodyStrong">
                    {format.number(metric.count.value)}
                  </Text>
                ) : (
                  <Badge
                    variant="pending"
                    size="sm"
                    label={t('learn:impact.screen.suppressed')}
                    testID={`impact-financial-suppressed-${metric.key}`}
                  />
                )}
              </View>
            ))}
          </Card>
        </>
      ) : null}

      <Button
        variant="secondary"
        fullWidth
        leftIcon="heart"
        label={t('learn:impact.stories.title')}
        onPress={() => router.push(href(ROUTES.impact.stories))}
        testID="impact-open-stories"
      />
      <Button
        variant="ghost"
        fullWidth
        leftIcon="userCheck"
        label={t('learn:charter.title')}
        onPress={() => router.push(href(ROUTES.initiatives.root))}
        testID="impact-open-charter"
      />
    </ImpactScaffold>
  );
}
