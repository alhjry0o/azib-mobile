import { useMemo, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  DatePicker,
  EmptyState,
  ErrorState,
  ListItem,
  RingProgress,
  Select,
  Skeleton,
  Text,
  TextInput,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import type { PlanCategory } from '@/repositories/contracts/budget-plan';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useTheme } from '@/theme';
import { CategoryBars } from '../../components/CategoryBars';
import { EstimateNotice } from '../../components/EstimateNotice';
import { MoneyInput } from '../../components/MoneyInput';
import { ToolsScaffold } from '../../components/ToolsScaffold';
import { exportPlanCsv, exportPlanJson } from '../../services/export-service';
import { exportPlanPdf } from '../../services/pdf-service';
import { useBudgetPlan } from '../hooks/use-budget-plan';
import { PLAN_CATEGORIES, planCategoryLabelKey } from '../state/categories';
import { compareScenario } from '../state/scenarios';

export function PlanEditorScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const format = useHomeFormatters();
  const params = useLocalSearchParams<{ planId?: string }>();
  const planId = params.planId ?? '';
  const detail = useBudgetPlan(planId);

  const [category, setCategory] = useState<PlanCategory>('mahr');
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [labelError, setLabelError] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<string | null>(null);
  const [scenarioAmount, setScenarioAmount] = useState<number | null>(null);
  const [scenarioLineId, setScenarioLineId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportDone, setExportDone] = useState<string | null>(null);

  const payload = detail.data?.payload ?? null;
  const plan = payload?.plan ?? null;
  const totals = payload?.totals ?? null;
  const savings = payload?.savings ?? null;

  const scenario = useMemo(() => {
    if (!plan || !scenarioLineId || scenarioAmount === null) return null;
    const result = compareScenario(plan.lines, plan.savedAmount, [
      { lineId: scenarioLineId, amount: scenarioAmount },
    ]);
    return result.ok ? result.value : null;
  }, [plan, scenarioLineId, scenarioAmount]);

  const add = async (): Promise<void> => {
    if (label.trim().length === 0) {
      setLabelError(t('tools:budget.editor.labelRequired'));
      return;
    }
    if (amount === null || amount <= 0) {
      setAmountError(t('tools:budget.editor.amountRequired'));
      return;
    }
    setLabelError(null);
    setAmountError(null);
    const result = await detail.addLine(category, label.trim(), amount);
    if (result.ok) {
      setLabel('');
      setAmount(null);
    }
  };

  const runExport = async (kind: 'json' | 'csv'): Promise<void> => {
    if (!plan || !totals) return;
    setExporting(true);
    setExportError(null);
    setExportDone(null);
    const exportPayload = {
      planId: plan.id,
      name: plan.name,
      lines: plan.lines.map((line) => ({
        label: line.label ?? t(planCategoryLabelKey(line.category)),
        category: line.category,
        amount: line.amount,
      })),
      savedAmount: totals.saved,
      total: totals.total,
      remaining: totals.remaining,
      targetDate: plan.targetDate,
      generatedAt: new Date().toISOString(),
    };
    const result =
      kind === 'json' ? await exportPlanJson(exportPayload) : await exportPlanCsv(exportPayload);
    setExporting(false);
    if (result.ok) setExportDone(kind);
    else setExportError(t('tools:budget.export.failed'));
  };

  const runPdfExport = async (): Promise<void> => {
    if (!plan || !totals) return;
    setExporting(true);
    setExportError(null);
    setExportDone(null);
    const result = await exportPlanPdf({
      title: plan.name,
      estimateNotice: t('tools:budget.export.pdf.estimate'),
      generatedLabel: t('tools:budget.export.pdf.generated', {
        date: format.date(new Date().toISOString()),
      }),
      emptyLabel: t('tools:budget.export.pdf.empty'),
      totalText: t('tools:budget.plans.total', { amount: format.number(totals.total) }),
      savedText: t('tools:budget.plans.saved', { amount: format.number(totals.saved) }),
      remainingText: t('tools:budget.plans.remaining', {
        amount: format.number(totals.remaining),
      }),
      colLabel: t('tools:budget.export.pdf.colLabel'),
      colCategory: t('tools:budget.export.pdf.colCategory'),
      colAmount: t('tools:budget.export.pdf.colAmount'),
      lines: plan.lines.map((line) => ({
        label: line.label ?? t(planCategoryLabelKey(line.category)),
        category: t(planCategoryLabelKey(line.category)),
        amount: format.number(line.amount),
      })),
    });
    setExporting(false);
    if (result.ok) {
      setExportDone('pdf');
      return;
    }
    setExportError(
      result.error.meta.code === 'PDF_WEB_UNSUPPORTED'
        ? t('tools:budget.export.pdfWebUnsupported')
        : t('tools:budget.export.pdfFailed'),
    );
  };

  return (
    <ToolsScaffold
      testID="plan-editor-screen"
      title={plan?.name ?? t('tools:budget.editor.title')}
      subtitle={t('tools:budget.editor.subtitle')}
      backTo={ROUTES.tools.calculator}
      notConnectedRetry={detail.refetch}
    >
      <EstimateNotice testID="editor-estimate" />
      {detail.isLoading ? <Skeleton variant="rect" height={140} /> : null}
      {detail.error ? (
        <ErrorState
          title={t('tools:budget.plans.errorTitle')}
          description={t('tools:budget.plans.errorDescription')}
          onRetry={detail.refetch}
          testID="editor-error"
        />
      ) : null}
      {detail.data && !detail.data.isOwner ? (
        <EmptyState
          icon="shield"
          title={t('tools:budget.editor.notOwner')}
          description={t('tools:budget.editor.notOwnerDescription')}
          testID="editor-forbidden"
        />
      ) : null}
      {detail.actionError ? (
        <Text variant="caption" color="accent" testID="editor-action-error">
          {t('tools:budget.editor.saveFailed')}
        </Text>
      ) : null}

      {payload && totals ? (
        <>
          <Card variant="crest" style={{ gap: theme.spacing[3] }} testID="editor-totals">
            <Text variant="h3">{t('tools:budget.editor.totals')}</Text>
            <View style={[{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing[4] }]}>
              <RingProgress
                value={totals.total > 0 ? totals.saved / totals.total : 0}
                size={96}
                strokeWidth={8}
                showLabel
                testID="editor-ring"
              />
              <View style={{ flex: 1, gap: theme.spacing[1] }}>
                <Text variant="body" color="secondary">
                  {t('tools:budget.plans.total', { amount: format.number(totals.total) })}
                </Text>
                <Text variant="body" color="secondary">
                  {t('tools:budget.plans.saved', { amount: format.number(totals.saved) })}
                </Text>
                <Text variant="h3" color="gold" testID="editor-remaining">
                  {t('tools:budget.plans.remaining', { amount: format.number(totals.remaining) })}
                </Text>
              </View>
            </View>
            <CategoryBars
              byCategory={totals.byCategory}
              total={totals.total}
              testID="editor-bars"
            />
          </Card>

          <MoneyInput
            testID="editor-saved"
            label={t('tools:budget.editor.savedAmount')}
            value={plan?.savedAmount ?? 0}
            onChange={(value) => {
              void detail.setSaved(value ?? 0);
            }}
          />
          <DatePicker
            testID="editor-target"
            label={t('tools:budget.editor.targetDate')}
            value={plan?.targetDate ? new Date(plan.targetDate) : null}
            onChange={(date) => {
              void detail.setTarget(date ? date.toISOString() : null);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            label={t('tools:budget.editor.clearDate')}
            onPress={() => {
              void detail.setTarget(null);
            }}
            testID="editor-clear-date"
          />

          <Card style={{ gap: theme.spacing[2] }} testID="editor-savings">
            <Text variant="h3">{t('tools:budget.editor.savings')}</Text>
            {savings ? (
              <>
                <Text variant="body" color="secondary">
                  {t('tools:budget.editor.months', { count: format.number(savings.months) })}
                </Text>
                <Text variant="h3" color="gold" testID="editor-monthly">
                  {t('tools:budget.editor.monthly', { amount: format.number(savings.monthly) })}
                </Text>
                {savings.reachesGoal ? (
                  <Badge
                    variant="success"
                    size="sm"
                    label={t('tools:budget.editor.reachesGoal')}
                    testID="editor-reaches-goal"
                  />
                ) : null}
              </>
            ) : (
              <Text variant="body" color="secondary" testID="editor-no-target">
                {t('tools:budget.editor.noTarget')}
              </Text>
            )}
          </Card>

          <Text variant="h3">{t('tools:budget.editor.lines')}</Text>
          {plan && plan.lines.length === 0 ? (
            <EmptyState
              icon="creditCard"
              title={t('tools:budget.editor.empty')}
              description={t('tools:budget.editor.emptyDescription')}
              testID="editor-lines-empty"
            />
          ) : null}
          {plan?.lines.map((line) => (
            <ListItem
              key={line.id}
              variant="card"
              title={line.label ?? t(planCategoryLabelKey(line.category))}
              subtitle={`${t(planCategoryLabelKey(line.category))} · ${format.number(line.amount)}`}
              testID={`editor-line-${line.id}`}
              trailing={
                <Button
                  variant="icon"
                  size="sm"
                  leftIcon="x"
                  accessibilityLabel={t('tools:budget.editor.remove')}
                  onPress={() => {
                    void detail.removeLine(line.id);
                  }}
                  testID={`editor-remove-${line.id}`}
                />
              }
            />
          ))}

          <Card style={{ gap: theme.spacing[3] }} testID="editor-add-form">
            <Text variant="h3">{t('tools:budget.editor.addLine')}</Text>
            <Select<PlanCategory>
              testID="editor-category"
              label={t('tools:budget.editor.category')}
              value={category}
              options={PLAN_CATEGORIES.map((c) => ({
                value: c,
                label: t(planCategoryLabelKey(c)),
              }))}
              onChange={setCategory}
            />
            <TextInput
              testID="editor-label"
              label={t('tools:budget.editor.label')}
              value={label}
              onChangeText={setLabel}
            />
            {labelError ? (
              <Text variant="caption" color="accent" testID="editor-label-error">
                {labelError}
              </Text>
            ) : null}
            <MoneyInput
              testID="editor-amount"
              label={t('tools:budget.editor.amount')}
              value={amount}
              onChange={setAmount}
            />
            {amountError ? (
              <Text variant="caption" color="accent" testID="editor-amount-error">
                {amountError}
              </Text>
            ) : null}
            <Button
              fullWidth
              loading={detail.busy}
              label={t('tools:budget.editor.addLine')}
              onPress={() => {
                void add();
              }}
              testID="editor-add"
            />
          </Card>

          {plan && plan.lines.length > 0 ? (
            <Card style={{ gap: theme.spacing[3] }} testID="editor-scenario">
              <Text variant="h3">{t('tools:budget.editor.scenario')}</Text>
              <Text variant="caption" color="secondary">
                {t('tools:budget.editor.scenarioHint')}
              </Text>
              <Select
                testID="editor-scenario-line"
                label={t('tools:budget.editor.label')}
                value={scenarioLineId}
                options={plan.lines.map((line) => ({
                  value: line.id,
                  label: line.label ?? t(planCategoryLabelKey(line.category)),
                }))}
                onChange={setScenarioLineId}
              />
              <MoneyInput
                testID="editor-scenario-amount"
                label={t('tools:budget.editor.amount')}
                value={scenarioAmount}
                onChange={setScenarioAmount}
              />
              {scenario ? (
                <Text variant="bodyStrong" color="gold" testID="editor-scenario-difference">
                  {t('tools:budget.editor.difference', {
                    amount: format.number(Math.abs(scenario.difference)),
                  })}
                </Text>
              ) : null}
              <Button
                variant="ghost"
                size="sm"
                label={t('tools:budget.editor.resetScenario')}
                onPress={() => {
                  setScenarioAmount(null);
                  setScenarioLineId(null);
                }}
                testID="editor-scenario-reset"
              />
            </Card>
          ) : null}

          <Card style={{ gap: theme.spacing[3] }} testID="editor-export">
            <Text variant="h3">{t('tools:budget.export.title')}</Text>
            <Text variant="caption" color="secondary">
              {t('tools:budget.export.localNote')}
            </Text>
            <Button
              fullWidth
              variant="secondary"
              leftIcon="sparkles"
              loading={exporting}
              label={t('tools:budget.export.json')}
              onPress={() => {
                void runExport('json');
              }}
              testID="editor-export-json"
            />
            <Button
              fullWidth
              variant="secondary"
              leftIcon="sparkles"
              loading={exporting}
              label={t('tools:budget.export.csv')}
              onPress={() => {
                void runExport('csv');
              }}
              testID="editor-export-csv"
            />
            <Button
              fullWidth
              variant="secondary"
              leftIcon="sparkles"
              loading={exporting}
              label={t('tools:budget.export.pdfButton')}
              onPress={() => {
                void runPdfExport();
              }}
              testID="editor-export-pdf"
            />
            {exportDone ? (
              <Text variant="caption" color="secondary" testID="editor-export-done">
                {exportDone === 'pdf'
                  ? t('tools:budget.export.pdfDone')
                  : t('tools:budget.export.done')}
              </Text>
            ) : null}
            {exportError ? (
              <Text variant="caption" color="accent" testID="editor-export-error">
                {exportError}
              </Text>
            ) : null}
            <Text
              variant="caption"
              color="tertiary"
              testID="editor-export-pdf-device-note"
            >
              {t('tools:budget.export.pdfDeviceNote')}
            </Text>
          </Card>
        </>
      ) : null}
    </ToolsScaffold>
  );
}
