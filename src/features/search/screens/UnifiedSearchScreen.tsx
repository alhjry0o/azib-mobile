import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Chip,
  EmptyState,
  ErrorState,
  NotConnectedState,
  Screen,
  Search,
  SegmentedControl,
  Skeleton,
  Text,
} from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { useProviderContainer } from '@/providers';
import { useTheme } from '@/theme';
import { SearchResultCard } from '../components/SearchResultCard';
import { useUnifiedSearch } from '../hooks/use-unified-search';
import { SEARCHABLE_TYPES, searchTypeLabelKey } from '../state/allowlist';
import { hasActiveSearchFilters, type SearchSort } from '../state/filters';

export function UnifiedSearchScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const container = useProviderContainer();
  const search = useUnifiedSearch();

  if (container.mode !== 'demo') {
    return (
      <Screen testID="search-screen" style={styles.center}>
        <NotConnectedState
          title={t('common:search.notConnected')}
          description={t('common:search.notConnectedDescription')}
          onRetry={search.refetch}
        />
      </Screen>
    );
  }

  const toggleType = (type: (typeof SEARCHABLE_TYPES)[number]): void => {
    const current = search.filters.types ?? [];
    const next = current.includes(type)
      ? current.filter((entry) => entry !== type)
      : [...current, type];
    search.setFilters({ ...search.filters, types: next.length > 0 ? next : null });
  };

  return (
    <Screen
      scroll
      testID="search-screen"
      contentStyle={{ gap: theme.spacing[4], paddingBottom: theme.spacing[12] }}
    >
      <Button
        variant="ghost"
        size="sm"
        leftIcon="arrowLeft"
        label={t('common:buttons.back')}
        onPress={() => router.replace(href(ROUTES.tabs.home))}
        testID="search-back"
        style={styles.back}
      />
      <Text variant="h1">{t('common:search.title')}</Text>
      <Text variant="body" color="secondary">
        {t('common:search.subtitle')}
      </Text>

      <Search
        testID="search-input"
        placeholder={t('common:search.placeholder')}
        value={search.text}
        onChangeText={search.setText}
        onClear={() => search.setText('')}
        onSubmitEditing={() => search.commit(search.text)}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: theme.spacing[2] }}
        testID="search-types"
      >
        {SEARCHABLE_TYPES.map((type) => (
          <Chip
            key={type}
            label={t(searchTypeLabelKey(type))}
            selected={(search.filters.types ?? []).includes(type)}
            onPress={() => toggleType(type)}
            testID={`search-type-${type}`}
          />
        ))}
      </ScrollView>

      <SegmentedControl<SearchSort>
        segments={[
          { value: 'relevance', label: t('common:search.sort.relevance') },
          { value: 'recent', label: t('common:search.sort.recent') },
        ]}
        value={search.filters.sort}
        onChange={(value) => search.setFilters({ ...search.filters, sort: value })}
        size="sm"
        testID="search-sort"
      />

      {hasActiveSearchFilters(search.filters) ? (
        <Button
          variant="ghost"
          size="sm"
          label={t('common:search.clearFilters')}
          onPress={search.clearFilters}
          testID="search-clear-filters"
        />
      ) : null}

      {search.history.length > 0 ? (
        <View style={{ gap: theme.spacing[2] }} testID="search-history">
          <Text variant="captionStrong" color="secondary">
            {t('common:search.history')}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: theme.spacing[2] }}
          >
            {search.history.map((term) => (
              <Chip
                key={term}
                label={term}
                onPress={() => search.commit(term)}
                testID={`search-history-${term}`}
              />
            ))}
          </ScrollView>
          <Button
            variant="ghost"
            size="sm"
            label={t('common:search.clearHistory')}
            onPress={search.clearHistory}
            testID="search-clear-history"
          />
        </View>
      ) : null}

      {search.suggestions.length > 0 ? (
        <View style={{ gap: theme.spacing[2] }} testID="search-suggestions">
          <Text variant="captionStrong" color="secondary">
            {t('common:search.suggestions')}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: theme.spacing[2] }}
          >
            {search.suggestions.map((term) => (
              <Chip
                key={term}
                label={term}
                onPress={() => search.commit(term)}
                testID={`search-suggestion-${term}`}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {search.isLoading ? <Skeleton variant="rect" height={100} /> : null}
      {search.error ? (
        <ErrorState
          title={t('common:search.errorTitle')}
          description={t('common:search.errorDescription')}
          onRetry={search.refetch}
          testID="search-error"
        />
      ) : null}
      {!search.isLoading && !search.error && search.text.trim().length === 0 ? (
        <EmptyState
          icon="search"
          title={t('common:search.idle')}
          description={t('common:search.idleDescription')}
          testID="search-idle"
        />
      ) : null}
      {!search.isLoading &&
      !search.error &&
      search.text.trim().length > 0 &&
      search.hits.length === 0 ? (
        <EmptyState
          icon="search"
          title={t('common:search.empty')}
          description={t('common:search.emptyDescription')}
          testID="search-empty"
        />
      ) : null}

      <View style={{ gap: theme.spacing[3] }}>
        {search.hits.map((hit) => (
          <SearchResultCard
            key={`${hit.doc.type}-${hit.doc.id}`}
            hit={hit}
            query={search.text}
          />
        ))}
      </View>
      <Text variant="caption" color="secondary">
        {t('common:search.privacyNote')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { justifyContent: 'center' },
  back: { alignSelf: 'flex-start', marginTop: 8 },
});
