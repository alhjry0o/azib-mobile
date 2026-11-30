import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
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
  TextInput,
} from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useTheme } from '@/theme';
import { EstimateNotice } from '../../components/EstimateNotice';
import { ToolsScaffold } from '../../components/ToolsScaffold';
import { useBudgetPlans } from '../../budget/hooks/use-budget-plans';
import { planCategoryLabelKey } from '../../budget/state/categories';
import { useChecklists } from '../hooks/use-checklists';
import { CHECKLIST_TEMPLATES } from '../templates';
import { itemStateLabelKey } from '../state/item-state';

export function GuideHomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const format = useHomeFormatters();
  const checklists = useChecklists();
  const plans = useBudgetPlans();
  const active = checklists.active;

  const [customLabel, setCustomLabel] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const selectedItem = active?.checklist.items.find((item) => item.id === selectedItemId) ?? null;
  const lineOptions = plans.rows.flatMap((row) =>
    row.plan.lines.map((line) => ({
      id: line.id,
      label: line.label ?? t(planCategoryLabelKey(line.category)),
      planName: row.plan.name,
    })),
  );

  const addCustom = async (): Promise<void> => {
    if (!active) return;
    if (customLabel.trim().length === 0) {
      setCustomError(t('tools:guide.home.customRequired'));
      return;
    }
    setCustomError(null);
    const result = await checklists.addCustom(active.checklist.id, customLabel.trim());
    if (result.ok) setCustomLabel('');
  };

  const searchSouk = (label: string): void => {
    router.push(href(`${ROUTES.souk.root}?q=${encodeURIComponent(label)}`));
  };
  const searchOffers = (label: string): void => {
    router.push(href(`${ROUTES.partners.root}?q=${encodeURIComponent(label)}`));
  };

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
          <View style={[styles.row, { gap: theme.spacing[4] }]}>
            <RingProgress
              value={active.progress.percent / 100}
              size={88}
              strokeWidth={8}
              showLabel
              testID="guide-ring"
            />
            <View style={styles.grow}>
              <Text variant="body" color="secondary">
                {t('tools:guide.home.itemsCount', {
                  done: format.number(active.progress.done),
                  total: format.number(active.progress.denominator),
                })}
              </Text>
            </View>
          </View>

          {active.checklist.items.map((item) => {
            const label = item.labelKey ? t(item.labelKey) : (item.label ?? '');
            return (
              <View key={item.id} style={[styles.row, { gap: theme.spacing[2] }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  onPress={() => setSelectedItemId(item.id)}
                  style={styles.grow}
                  testID={`guide-select-${item.id}`}
                >
                  <Text variant="body" testID={`guide-item-${item.id}`}>
                    {label}
                  </Text>
                  {item.budgetLineId ? (
                    <Text variant="caption" color="gold">
                      {t('tools:guide.home.linked')}
                    </Text>
                  ) : null}
                </Pressable>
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
            );
          })}

          <TextInput
            testID="guide-custom-label"
            label={t('tools:guide.home.customLabel')}
            value={customLabel}
            onChangeText={setCustomLabel}
          />
          {customError ? (
            <Text variant="caption" color="accent" testID="guide-custom-error">
              {customError}
            </Text>
          ) : null}
          <Button
            fullWidth
            leftIcon="plus"
            loading={checklists.busy}
            label={t('tools:guide.home.addCustom')}
            onPress={() => {
              void addCustom();
            }}
            testID="guide-add-custom"
          />
        </Card>
      ) : null}

      {active && selectedItem ? (
        <Card style={{ gap: theme.spacing[3] }} testID="guide-item-tools">
          <Text variant="h3">{t('tools:guide.home.itemTools')}</Text>
          <Text variant="body" color="secondary">
            {selectedItem.labelKey ? t(selectedItem.labelKey) : (selectedItem.label ?? '')}
          </Text>

          <Button
            fullWidth
            variant="secondary"
            leftIcon="shoppingBag"
            label={t('tools:guide.home.searchSouk')}
            onPress={() =>
              searchSouk(
                selectedItem.labelKey ? t(selectedItem.labelKey) : (selectedItem.label ?? ''),
              )
            }
            testID="guide-search-souk"
          />
          <Button
            fullWidth
            variant="secondary"
            leftIcon="users"
            label={t('tools:guide.home.searchOffers')}
            onPress={() =>
              searchOffers(
                selectedItem.labelKey ? t(selectedItem.labelKey) : (selectedItem.label ?? ''),
              )
            }
            testID="guide-search-offers"
          />

          <Text variant="captionStrong" color="secondary">
            {t('tools:guide.home.linkTitle')}
          </Text>
          {lineOptions.length === 0 ? (
            <Text variant="caption" color="secondary" testID="guide-no-lines">
              {t('tools:guide.home.noLines')}
            </Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: theme.spacing[2] }}
              testID="guide-line-options"
            >
              {lineOptions.map((option) => (
                <Chip
                  key={option.id}
                  label={`${option.planName} · ${option.label}`}
                  selected={selectedItem.budgetLineId === option.id}
                  onPress={() => {
                    void checklists.link(active.checklist.id, selectedItem.id, option.id);
                  }}
                  testID={`guide-link-${option.id}`}
                />
              ))}
            </ScrollView>
          )}
          <Button
            variant="ghost"
            size="sm"
            label={t('tools:guide.home.unlink')}
            onPress={() => {
              void checklists.link(active.checklist.id, selectedItem.id, null);
            }}
            testID="guide-unlink"
          />
          <Button
            variant="ghost"
            size="sm"
            leftIcon="x"
            label={t('tools:guide.home.removeItem')}
            onPress={() => {
              void checklists.removeItem(active.checklist.id, selectedItem.id).then((result) => {
                if (result.ok) setSelectedItemId(null);
              });
            }}
            testID="guide-remove-item"
          />
        </Card>
      ) : null}

      <Button
        variant="ghost"
        fullWidth
        label={t('tools:hub.calculator')}
        onPress={() => router.replace(href(ROUTES.tools.calculator))}
        testID="guide-open-calculator"
      />
    </ToolsScaffold>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  grow: { flex: 1 },
});
