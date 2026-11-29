import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { Button, Card, Chip, EmptyState, ErrorState, Text } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useTheme } from '@/theme';
import { EstimateNotice } from '../../components/EstimateNotice';
import { ToolsScaffold } from '../../components/ToolsScaffold';
import { usePlanCompare } from '../hooks/use-plan-compare';

export function CompareScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const format = useHomeFormatters();
  const compare = usePlanCompare();

  return (
    <ToolsScaffold
      testID="compare-screen"
      title={t('tools:budget.compare.title')}
      subtitle={t('tools:budget.compare.subtitle')}
      backTo={ROUTES.tools.calculator}
      notConnectedRetry={compare.refetch}
    >
      <EstimateNotice testID="compare-estimate" />
      <Text variant="caption" color="secondary">
        {t('tools:budget.compare.hint')}
      </Text>

      {compare.error ? (
        <ErrorState
          title={t('tools:budget.plans.errorTitle')}
          description={t('tools:budget.plans.errorDescription')}
          onRetry={compare.refetch}
          testID="compare-error"
        />
      ) : null}

      {!compare.isLoading && compare.options.length === 0 ? (
        <EmptyState
          icon="creditCard"
          title={t('tools:budget.compare.empty')}
          description={t('tools:budget.compare.emptyDescription')}
          action={{
            label: t('tools:budget.plans.title'),
            onPress: () => router.replace(ROUTES.tools.calculator as never),
          }}
          testID="compare-empty"
        />
      ) : null}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: theme.spacing[2] }}
        testID="compare-options"
      >
        {compare.options.map((option) => (
          <Chip
            key={option.planId}
            label={option.name}
            selected={compare.selected.includes(option.planId)}
            onPress={() => compare.toggle(option.planId)}
            testID={`compare-option-${option.planId}`}
          />
        ))}
      </ScrollView>

      <Button
        variant="ghost"
        size="sm"
        label={t('tools:budget.compare.clear')}
        onPress={compare.clear}
        testID="compare-clear"
      />

      {!compare.canRun ? (
        <Text variant="caption" color="secondary" testID="compare-need-two">
          {t('tools:budget.compare.needTwo')}
        </Text>
      ) : null}

      {compare.result ? (
        <Card variant="crest" style={{ gap: theme.spacing[3] }} testID="compare-result">
          <Text variant="h3" color="gold" testID="compare-spread">
            {t('tools:budget.compare.spread', {
              amount: format.number(compare.result.spread),
            })}
          </Text>
          <View style={[styles.row, { gap: theme.spacing[3] }]}>
            {compare.result.rows.map((row) => (
              <View key={row.planId} style={styles.column} testID={`compare-col-${row.planId}`}>
                <Text variant="captionStrong" numberOfLines={2}>
                  {row.name}
                </Text>
                <Text variant="body" color="secondary">
                  {format.number(row.total)}
                </Text>
                <Text variant="caption" color="secondary">
                  {t('tools:budget.plans.remaining', { amount: format.number(row.remaining) })}
                </Text>
                <Text variant="caption" color="gold">
                  {t('tools:budget.compare.versusFirst', {
                    amount: format.number(Math.abs(row.versusFirst)),
                  })}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      ) : null}
    </ToolsScaffold>
  );
}

const styles = {
  row: { flexDirection: 'row' as const, alignItems: 'flex-start' as const },
  column: { flex: 1, gap: 4 },
};
