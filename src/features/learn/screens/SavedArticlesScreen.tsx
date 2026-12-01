import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { EmptyState, ErrorState, Skeleton, Text } from '@/components/ui';
import { useTheme } from '@/theme';
import { ArticleCard } from '../components/ArticleCard';
import { LearnScaffold } from '../components/LearnScaffold';
import { useSavedArticles } from '../hooks/use-articles';

export function SavedArticlesScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const saved = useSavedArticles();

  return (
    <LearnScaffold
      testID="learn-saved-screen"
      title={t('learn:saved.title')}
      subtitle={t('learn:saved.subtitle')}
      notConnectedRetry={saved.refetch}
    >
      {saved.isLoading ? <Skeleton variant="rect" height={120} /> : null}
      {saved.error ? (
        <ErrorState
          title={t('learn:saved.errorTitle')}
          description={t('learn:saved.errorDescription')}
          onRetry={saved.refetch}
          testID="learn-saved-error"
        />
      ) : null}
      {!saved.isLoading && !saved.error && saved.rows.length === 0 ? (
        <EmptyState
          icon="heart"
          title={t('learn:saved.empty')}
          description={t('learn:saved.emptyDescription')}
          testID="learn-saved-empty"
        />
      ) : null}
      <View style={{ gap: theme.spacing[3] }}>
        {saved.rows.map((row) => (
          <ArticleCard key={row.id} article={row} />
        ))}
      </View>
      <Text variant="caption" color="secondary">
        {t('learn:saved.privateNote')}
      </Text>
    </LearnScaffold>
  );
}
