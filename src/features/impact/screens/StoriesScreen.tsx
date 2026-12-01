import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge, Banner, Card, EmptyState, ErrorState, Skeleton, Text } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useTheme } from '@/theme';
import { ImpactScaffold } from '../components/ImpactScaffold';
import { useSuccessStories } from '../hooks/use-success-stories';

export function StoriesScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const stories = useSuccessStories();

  return (
    <ImpactScaffold
      testID="stories-screen"
      title={t('learn:impact.stories.title')}
      subtitle={t('learn:impact.stories.subtitle')}
      backTo={ROUTES.impact.root}
      notConnectedRetry={stories.refetch}
    >
      <Banner
        variant="info"
        message={t('learn:impact.stories.consentNote')}
        testID="stories-consent-note"
      />
      {stories.isLoading ? <Skeleton variant="rect" height={120} /> : null}
      {stories.error ? (
        <ErrorState
          title={t('learn:impact.stories.errorTitle')}
          description={t('learn:impact.stories.errorDescription')}
          onRetry={stories.refetch}
          testID="stories-error"
        />
      ) : null}
      {!stories.isLoading && !stories.error && stories.rows.length === 0 ? (
        <EmptyState
          icon="shield"
          title={t('learn:impact.stories.empty')}
          description={t('learn:impact.stories.emptyDescription')}
          testID="stories-empty"
        />
      ) : null}
      <View style={{ gap: theme.spacing[3] }}>
        {stories.rows.map((row) => (
          <Card key={row.id} style={{ gap: theme.spacing[2] }} testID={`story-${row.id}`}>
            <Text variant="bodyStrong">{t(row.categoryKey)}</Text>
            {row.governorateKey ? (
              <Text variant="caption" color="secondary">
                {t(row.governorateKey)}
              </Text>
            ) : null}
            {row.dataOrigin === 'demo' ? (
              <Badge variant="demo" size="sm" label={t('learn:notice.demo')} />
            ) : null}
          </Card>
        ))}
      </View>
    </ImpactScaffold>
  );
}
