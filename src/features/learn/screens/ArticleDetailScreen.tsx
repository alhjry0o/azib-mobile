import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, EmptyState, ErrorState, Skeleton, Text } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useTheme } from '@/theme';
import { ApprovalCard } from '../components/ApprovalCard';
import { ContentNotice } from '../components/ContentNotice';
import { LearnScaffold } from '../components/LearnScaffold';
import { MarkdownView } from '../components/MarkdownView';
import { VideoLinkCard } from '../components/VideoLinkCard';
import { useArticle } from '../hooks/use-article';
import { learnCategoryLabelKey } from '../state/categories';

export function ArticleDetailScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ slug?: string }>();
  const slug = params.slug ?? '';
  const detail = useArticle(slug);
  const data = detail.data;

  return (
    <LearnScaffold
      testID="article-screen"
      title={data ? t(data.article.titleKey) : t('learn:article.title')}
      backTo={ROUTES.learn.root}
      notConnectedRetry={detail.refetch}
    >
      <ContentNotice testID="article-notice" />
      {detail.isLoading ? <Skeleton variant="rect" height={160} /> : null}
      {detail.error ? (
        <ErrorState
          title={t('learn:article.errorTitle')}
          description={t('learn:article.errorDescription')}
          onRetry={detail.refetch}
          testID="article-error"
        />
      ) : null}
      {!detail.isLoading && !detail.error && !data ? (
        <EmptyState
          icon="info"
          title={t('learn:article.notFound')}
          description={t('learn:article.notFoundDescription')}
          testID="article-missing"
        />
      ) : null}
      {detail.actionError ? (
        <Text variant="caption" color="accent" testID="article-action-error">
          {t('learn:errors.noSession')}
        </Text>
      ) : null}

      {data ? (
        <>
          <Text variant="caption" color="secondary">
            {t(learnCategoryLabelKey(data.article.category ?? 'tips'))}
          </Text>
          {(data.article.readingMinutes ?? 0) > 0 ? (
            <Text variant="caption" color="tertiary" testID="article-reading-time">
              {t('learn:article.readingMinutes', {
                minutes: data.article.readingMinutes ?? 0,
              })}
            </Text>
          ) : null}

          <MarkdownView
            markdown={t(data.article.bodyMarkdownKey ?? data.article.bodyKey)}
            testID="article-body"
          />

          <Text variant="caption" color="tertiary">
            {t('learn:article.linksNote')}
          </Text>

          {data.videoUrl ? <VideoLinkCard url={data.videoUrl} testID="article-video" /> : null}

          <ApprovalCard article={data.article} testID="article-approval" />

          <Button
            fullWidth
            variant={data.saved ? 'secondary' : 'ghost'}
            leftIcon="heart"
            loading={detail.busy}
            label={data.saved ? t('learn:article.unsave') : t('learn:article.save')}
            onPress={() => {
              void detail.toggleSave();
            }}
            testID="article-save"
          />
          <Text variant="caption" color="secondary" style={{ marginBottom: theme.spacing[4] }}>
            {t('learn:article.saveNote')}
          </Text>
        </>
      ) : null}
    </LearnScaffold>
  );
}
