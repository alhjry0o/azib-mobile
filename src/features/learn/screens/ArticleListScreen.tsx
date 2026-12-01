import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import {
  Button,
  Chip,
  EmptyState,
  ErrorState,
  NotConnectedState,
  Screen,
  Search,
  Skeleton,
  Text,
} from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { useProviderContainer } from '@/providers';
import { useTheme } from '@/theme';
import { ArticleCard } from '../components/ArticleCard';
import { ContentNotice } from '../components/ContentNotice';
import { useArticles } from '../hooks/use-articles';
import { LEARN_CATEGORIES, isLearnCategory, learnCategoryLabelKey } from '../state/categories';

export function ArticleListScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const container = useProviderContainer();
  const params = useLocalSearchParams<{ key?: string }>();
  const rawKey = params.key ?? null;
  const categoryKey = rawKey !== null && isLearnCategory(rawKey) ? rawKey : null;
  const articles = useArticles(categoryKey);

  if (container.mode !== 'demo') {
    return (
      <Screen testID="learn-screen" style={{ justifyContent: 'center' }}>
        <NotConnectedState
          title={t('learn:list.notConnected')}
          description={t('learn:list.notConnectedDescription')}
          onRetry={articles.refetch}
        />
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      testID="learn-screen"
      contentStyle={{ gap: theme.spacing[4], paddingBottom: theme.spacing[12] }}
    >
      <Text variant="h1" style={{ marginTop: theme.spacing[4] }}>
        {categoryKey ? t(learnCategoryLabelKey(categoryKey)) : t('learn:list.title')}
      </Text>
      <Text variant="body" color="secondary">
        {t('learn:list.subtitle')}
      </Text>
      <ContentNotice testID="learn-list-notice" />

      <Button
        variant="secondary"
        fullWidth
        leftIcon="heart"
        label={t('learn:saved.title')}
        onPress={() => router.push(href(ROUTES.learn.saved))}
        testID="learn-open-saved"
      />

      <Search
        testID="learn-search"
        placeholder={t('learn:list.searchPlaceholder')}
        value={articles.text}
        onChangeText={articles.setText}
        onClear={articles.clearText}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: theme.spacing[2] }}
        testID="learn-categories"
      >
        <Chip
          label={t('learn:list.all')}
          selected={categoryKey === null}
          onPress={() => router.replace(href(ROUTES.learn.root))}
          testID="learn-category-all"
        />
        {LEARN_CATEGORIES.map((category) => (
          <Chip
            key={category}
            label={t(learnCategoryLabelKey(category))}
            selected={categoryKey === category}
            onPress={() => router.push(href(ROUTES.learn.category(category)))}
            testID={`learn-category-${category}`}
          />
        ))}
      </ScrollView>

      {articles.isLoading ? <Skeleton variant="rect" height={120} /> : null}
      {articles.error ? (
        <ErrorState
          title={t('learn:list.errorTitle')}
          description={t('learn:list.errorDescription')}
          onRetry={articles.refetch}
          testID="learn-error"
        />
      ) : null}
      {!articles.isLoading && !articles.error && articles.rows.length === 0 ? (
        <EmptyState
          icon="info"
          title={t('learn:list.empty')}
          description={t('learn:list.emptyDescription')}
          testID="learn-empty"
        />
      ) : null}

      <View style={{ gap: theme.spacing[3] }}>
        {articles.rows.map((row) => (
          <ArticleCard key={row.id} article={row} />
        ))}
      </View>
    </Screen>
  );
}
