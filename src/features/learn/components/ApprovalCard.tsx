// Approval fields are always visible inside the article (HRD P15 §4).
import { useTranslation } from 'react-i18next';
import { Card, Text } from '@/components/ui';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useTheme } from '@/theme';
import type { ContentRecord } from '@/repositories/contracts/content';

export interface ApprovalCardProps {
  readonly article: ContentRecord;
  readonly testID?: string;
}

export function ApprovalCard({ article, testID }: ApprovalCardProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const format = useHomeFormatters();
  const sources = article.sourceKeys ?? [];

  return (
    <Card style={{ gap: theme.spacing[2] }} testID={testID}>
      <Text variant="h3">{t('learn:article.approval')}</Text>
      <Text variant="body" color="secondary" testID={testID ? `${testID}-reviewer` : undefined}>
        {t('learn:article.reviewer', {
          name: article.reviewerName ?? t('learn:article.unknownReviewer'),
        })}
      </Text>
      {article.reviewedAt ? (
        <Text variant="caption" color="secondary" testID={testID ? `${testID}-date` : undefined}>
          {t('learn:article.reviewedAt', { date: format.date(article.reviewedAt) })}
        </Text>
      ) : null}
      <Text variant="captionStrong" color="secondary">
        {t('learn:article.sources')}
      </Text>
      {sources.length === 0 ? (
        <Text variant="caption" color="tertiary">
          {t('learn:article.noSources')}
        </Text>
      ) : (
        sources.map((key) => (
          <Text key={key} variant="caption" color="secondary">
            {t(key)}
          </Text>
        ))
      )}
    </Card>
  );
}
