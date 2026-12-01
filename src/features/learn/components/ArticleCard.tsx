import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Badge, Button, Card, Text } from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { useTheme } from '@/theme';
import { learnCategoryLabelKey } from '../state/categories';
import type { ArticleSummary } from '../hooks/use-articles';

export interface ArticleCardProps {
  readonly article: ArticleSummary;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <Card style={{ gap: theme.spacing[2] }} testID={`article-card-${article.slug}`}>
      <Text variant="h3">{t(article.titleKey)}</Text>
      {article.summaryKey ? (
        <Text variant="body" color="secondary">
          {t(article.summaryKey)}
        </Text>
      ) : null}
      <Text variant="caption" color="secondary">
        {t(learnCategoryLabelKey(article.category))}
      </Text>
      {article.readingMinutes > 0 ? (
        <Text variant="caption" color="tertiary">
          {t('learn:list.readingMinutes', { minutes: article.readingMinutes })}
        </Text>
      ) : null}
      {article.hasVideo ? (
        <Badge variant="info" size="sm" label={t('learn:video.title')} />
      ) : null}
      {article.dataOrigin === 'demo' ? (
        <Badge variant="demo" size="sm" label={t('learn:notice.demo')} />
      ) : null}
      <Button
        variant="secondary"
        size="sm"
        label={t('learn:list.open')}
        onPress={() => router.push(href(ROUTES.learn.article(article.slug)))}
        testID={`article-open-${article.slug}`}
      />
    </Card>
  );
}
