// Every metric shows its definition, its source and its evaluation date.
// Suppressed and unavailable are honest states, never a zero.
import { useTranslation } from 'react-i18next';
import { Badge, Card, Text } from '@/components/ui';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useTheme } from '@/theme';
import type { MetricResult } from '../state/aggregation';

export interface MetricCardProps {
  readonly metric: MetricResult;
}

export function MetricCard({ metric }: MetricCardProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const format = useHomeFormatters();
  const cell = metric.count;

  return (
    <Card style={{ gap: theme.spacing[2] }} testID={`metric-${metric.key}`}>
      <Text variant="bodyStrong">{t(metric.definitionKey)}</Text>
      {metric.availability === 'value' && cell?.kind === 'value' ? (
        <Text variant="h2" color="gold" testID={`metric-value-${metric.key}`}>
          {format.number(cell.value)}
        </Text>
      ) : null}
      {metric.availability === 'suppressed' ? (
        <Badge
          variant="pending"
          size="sm"
          label={t('learn:impact.screen.suppressed')}
          testID={`metric-suppressed-${metric.key}`}
        />
      ) : null}
      {metric.availability === 'unavailable' ? (
        <Text
          variant="caption"
          color="secondary"
          testID={`metric-unavailable-${metric.key}`}
        >
          {t(metric.unavailableReasonKey ?? 'learn:impact.unavailable.generic')}
        </Text>
      ) : null}
      <Text variant="caption" color="secondary">
        {t(metric.sourceKey)}
      </Text>
      <Text variant="caption" color="tertiary">
        {t('learn:impact.screen.evaluatedAt', { date: format.date(metric.evaluatedAt) })}
      </Text>
    </Card>
  );
}
