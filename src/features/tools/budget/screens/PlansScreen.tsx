import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  RingProgress,
  Text,
  TextInput,
} from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useShellStore } from '@/stores';
import { useTheme } from '@/theme';
import { EstimateNotice } from '../../components/EstimateNotice';
import { ToolsScaffold } from '../../components/ToolsScaffold';
import { useBudgetPlans } from '../hooks/use-budget-plans';

export function PlansScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const format = useHomeFormatters();
  const plans = useBudgetPlans();
  const openDialog = useShellStore((s) => s.openDialog);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const create = async (): Promise<void> => {
    if (name.trim().length === 0) {
      setNameError(t('tools:budget.plans.nameRequired'));
      return;
    }
    setNameError(null);
    const result = await plans.create(name.trim());
    if (result.ok) {
      setName('');
      router.push(href(ROUTES.tools.plan(result.value.id)));
    }
  };

  const confirmDelete = (planId: string, planName: string): void => {
    openDialog({
      title: t('tools:budget.plans.deleteConfirmTitle'),
      description: t('tools:budget.plans.deleteConfirmDescription', { name: planName }),
      confirmLabel: t('tools:budget.plans.deleteConfirm'),
      cancelLabel: t('common:buttons.cancel'),
      destructive: true,
      onConfirm: () => {
        void plans.remove(planId);
      },
    });
  };

  return (
    <ToolsScaffold
      testID="plans-screen"
      title={t('tools:budget.plans.title')}
      subtitle={t('tools:budget.plans.subtitle')}
      notConnectedRetry={plans.refetch}
    >
      <EstimateNotice testID="plans-estimate" />

      <TextInput
        testID="plans-name"
        label={t('tools:budget.plans.nameLabel')}
        placeholder={t('tools:budget.plans.namePlaceholder')}
        value={name}
        onChangeText={setName}
      />
      {nameError ? (
        <Text variant="caption" color="accent" testID="plans-name-error">
          {nameError}
        </Text>
      ) : null}
      <Button
        fullWidth
        leftIcon="plus"
        loading={plans.busy}
        label={t('tools:budget.plans.create')}
        onPress={() => {
          void create();
        }}
        testID="plans-create"
      />
      <Button
        variant="secondary"
        fullWidth
        leftIcon="creditCard"
        label={t('tools:budget.plans.compare')}
        onPress={() => router.push(href(ROUTES.tools.compare))}
        testID="plans-open-compare"
      />

      {plans.actionError ? (
        <Text variant="caption" color="accent" testID="plans-action-error">
          {t('tools:budget.plans.deleteFailed')}
        </Text>
      ) : null}
      {plans.error ? (
        <ErrorState
          title={t('tools:budget.plans.errorTitle')}
          description={t('tools:budget.plans.errorDescription')}
          onRetry={plans.refetch}
          testID="plans-error"
        />
      ) : null}
      {!plans.isLoading && !plans.error && plans.rows.length === 0 ? (
        <EmptyState
          icon="creditCard"
          title={t('tools:budget.plans.empty')}
          description={t('tools:budget.plans.emptyDescription')}
          testID="plans-empty"
        />
      ) : null}

      <View style={{ gap: theme.spacing[3] }}>
        {plans.rows.map((row) => (
          <Card key={row.plan.id} style={{ gap: theme.spacing[2] }} testID={`plan-card-${row.plan.id}`}>
            <Text variant="h3">{row.plan.name}</Text>
            {row.totals ? (
              <View style={[{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing[3] }]}>
                <RingProgress
                  value={row.totals.total > 0 ? row.totals.saved / row.totals.total : 0}
                  size={64}
                  strokeWidth={6}
                  showLabel
                  testID={`plan-ring-${row.plan.id}`}
                />
                <View style={{ flex: 1, gap: theme.spacing[1] }}>
                  <Text variant="caption" color="secondary">
                    {t('tools:budget.plans.total', { amount: format.number(row.totals.total) })}
                  </Text>
                  <Text variant="caption" color="secondary">
                    {t('tools:budget.plans.saved', { amount: format.number(row.totals.saved) })}
                  </Text>
                  <Text variant="bodyStrong" color="gold">
                    {t('tools:budget.plans.remaining', {
                      amount: format.number(row.totals.remaining),
                    })}
                  </Text>
                </View>
              </View>
            ) : null}
            <Button
              variant="secondary"
              size="sm"
              label={t('tools:budget.plans.open')}
              onPress={() => router.push(href(ROUTES.tools.plan(row.plan.id)))}
              testID={`plan-open-${row.plan.id}`}
            />
            <Button
              variant="ghost"
              size="sm"
              label={t('tools:budget.plans.delete')}
              onPress={() => confirmDelete(row.plan.id, row.plan.name)}
              testID={`plan-delete-${row.plan.id}`}
            />
          </Card>
        ))}
      </View>
    </ToolsScaffold>
  );
}
