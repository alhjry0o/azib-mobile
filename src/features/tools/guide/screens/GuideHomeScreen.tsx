import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  ListItem,
  RingProgress,
  Text,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useTheme } from '@/theme';
import { EstimateNotice } from '../../components/EstimateNotice';
import { ToolsScaffold } from '../../components/ToolsScaffold';
import { useChecklists } from '../hooks/use-checklists';
import { CHECKLIST_TEMPLATES } from '../templates';
import { itemStateLabelKey } from '../state/item-state';

export function GuideHomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const format = useHomeFormatters();
  const checklists = useChecklists();
  const active = checklists.active;

  return (
    <ToolsScaffold
      testID="guide-screen"
      title={t('tools:guide.home.title')}
      subtitle={t('tools:guide.home.subtitle')}
      notConnectedRetry={checklists.refetch}
    >
      <EstimateNotice testID="guide-estimate" />

      <Text variant="h3">{t('tools:guide.home.start')}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: theme.spacing[2] }}
        testID="guide-templates"
      >
        {CHECKLIST_TEMPLATES.map((template) => (
          <Chip
            key={template.key}
            label={t(template.titleKey)}
            onPress={() => {
              void checklists.create(template.key);
            }}
            testID={`guide-template-${template.key}`}
          />
        ))}
      </ScrollView>

      {checklists.actionError ? (
        <Text variant="caption" color="accent" testID="guide-action-error">
          {t('tools:guide.home.createFailed')}
        </Text>
      ) : null}
      {checklists.error ? (
        <ErrorState
          title={t('tools:guide.home.errorTitle')}
          description={t('tools:guide.home.errorDescription')}
          onRetry={checklists.refetch}
          testID="guide-error"
        />
      ) : null}

      {!checklists.isLoading && checklists.rows.length === 0 ? (
        <EmptyState
          icon="checkCircle"
          title={t('tools:guide.home.empty')}
          description={t('tools:guide.home.emptyDescription')}
          testID="guide-empty"
        />
      ) : null}

      <View style={{ gap: theme.spacing[2] }}>
        {checklists.rows.map((row) => (
          <ListItem
            key={row.checklist.id}
            variant="card"
            title={t(row.checklist.titleKey)}
            subtitle={t('tools:guide.home.progress', {
              percent: format.number(row.progress.percent),
            })}
            onPress={() => checklists.setActiveId(row.checklist.id)}
            testID={`guide-checklist-${row.checklist.id}`}
          />
        ))}
      </View>

      {active ? (
        <Card variant="crest" style={{ gap: theme.spacing[3] }} testID="guide-active">
          <Text variant="h3">{t(active.checklist.titleKey)}</Text>
          <View style={[{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing[4] }]}>
            <RingProgress
              value={active.progress.percent / 100}
              size={88}
              strokeWidth={8}
              showLabel
              testID="guide-ring"
            />
            <View style={{ flex: 1, gap: theme.spacing[1] }}>
              <Text variant="body" color="secondary">
                {t('tools:guide.home.itemsCount', {
                  done: format.number(active.progress.done),
                  total: format.number(active.progress.denominator),
                })}
              </Text>
              <Text variant="caption" color="tertiary">
                {t('tools:guide.home.detailNote')}
              </Text>
            </View>
          </View>
          {active.checklist.items.map((item) => (
            <View
              key={item.id}
              style={[styles.row, { gap: theme.spacing[2] }]}
              testID={`guide-item-${item.id}`}
            >
              <Text variant="body" style={styles.grow}>
                {item.labelKey ? t(item.labelKey) : (item.label ?? '')}
              </Text>
              <Badge
                variant={item.state === 'needed' ? 'pending' : 'success'}
                size="sm"
                label={t(itemStateLabelKey(item.state))}
                testID={`guide-item-state-${item.id}`}
              />
              <Button
                variant="icon"
                size="sm"
                leftIcon="checkCircle"
                accessibilityLabel={t(itemStateLabelKey(item.state))}
                loading={checklists.busy}
                onPress={() => {
                  void checklists.cycle(active.checklist.id, item.id);
                }}
                testID={`guide-cycle-${item.id}`}
              />
            </View>
          ))}
        </Card>
      ) : null}

      <Button
        variant="ghost"
        fullWidth
        label={t('tools:hub.calculator')}
        onPress={() => router.replace(ROUTES.tools.calculator as never)}
        testID="guide-open-calculator"
      />
    </ToolsScaffold>
  );
}

const styles = {
  row: { flexDirection: 'row' as const, alignItems: 'center' as const },
  grow: { flex: 1 },
};
