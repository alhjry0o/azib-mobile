import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Badge,
  Banner,
  Button,
  Card,
  Checkbox,
  ErrorState,
  Skeleton,
  Switch,
  Text,
} from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useShellStore } from '@/stores';
import { useTheme } from '@/theme';
import { InitiativeScaffold } from '../components/InitiativeScaffold';
import { useCharter } from '../hooks/use-charter';
import { CHARTER_CLAUSES, clauseLabelKey } from '../state/charter';

export function CharterScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const format = useHomeFormatters();
  const openDialog = useShellStore((s) => s.openDialog);
  const charter = useCharter();
  const data = charter.data;
  const allAcknowledged = CHARTER_CLAUSES.every((clause) =>
    charter.acknowledged.includes(clause),
  );

  const confirmWithdraw = (): void => {
    openDialog({
      title: t('learn:charter.withdrawConfirmTitle'),
      description: t('learn:charter.withdrawConfirmDescription'),
      confirmLabel: t('learn:charter.withdrawConfirm'),
      cancelLabel: t('common:buttons.cancel'),
      destructive: true,
      onConfirm: () => {
        void charter.withdraw();
      },
    });
  };

  return (
    <InitiativeScaffold
      testID="charter-screen"
      title={t('learn:charter.title')}
      subtitle={t('learn:charter.subtitle')}
      notConnectedRetry={charter.refetch}
    >
      <Banner variant="info" message={t('learn:charter.noScoring')} testID="charter-no-scoring" />
      <Banner
        variant="warning"
        message={t('learn:notice.notGuidance')}
        testID="charter-not-guidance"
      />

      {charter.isLoading ? <Skeleton variant="rect" height={140} /> : null}
      {charter.error ? (
        <ErrorState
          title={t('learn:charter.errorTitle')}
          description={t('learn:charter.errorDescription')}
          onRetry={charter.refetch}
          testID="charter-error"
        />
      ) : null}
      {charter.actionError ? (
        <Text variant="caption" color="accent" testID="charter-action-error">
          {t('learn:charter.actionFailed')}
        </Text>
      ) : null}

      <Card style={{ gap: theme.spacing[3] }} testID="charter-clauses">
        <Text variant="h3">{t('learn:charter.clausesTitle')}</Text>
        <Text variant="caption" color="secondary">
          {t('learn:charter.intro')}
        </Text>
        {CHARTER_CLAUSES.map((clause) => (
          <Checkbox
            key={clause}
            testID={`charter-clause-${clause}`}
            checked={charter.acknowledged.includes(clause)}
            onCheckedChange={() => charter.toggleClause(clause)}
            label={t(clauseLabelKey(clause))}
          />
        ))}
      </Card>

      {data?.mine ? (
        <Card style={{ gap: theme.spacing[3] }} testID="charter-committed">
          <Badge variant="verified" label={t('learn:charter.committed')} />
          <Switch
            value={data.mine.nameDisplayConsent}
            onValueChange={(value) => {
              void charter.setNameConsent(value);
            }}
            disabled={charter.busy}
            label={t('learn:charter.nameConsent')}
            labelFirst
            testID="charter-name-consent"
          />
          <Text variant="caption" color="secondary">
            {t('learn:charter.nameConsentNote')}
          </Text>
          <Button
            variant="ghost"
            fullWidth
            loading={charter.busy}
            label={t('learn:charter.withdraw')}
            onPress={confirmWithdraw}
            testID="charter-withdraw"
          />
        </Card>
      ) : (
        <Button
          fullWidth
          variant="gold"
          disabled={!allAcknowledged}
          loading={charter.busy}
          label={t('learn:charter.commit')}
          onPress={() => {
            void charter.commit();
          }}
          testID="charter-commit"
        />
      )}

      <Card style={{ gap: theme.spacing[2] }} testID="charter-total">
        <Text variant="h3">{t('learn:charter.total')}</Text>
        {data?.total.kind === 'value' ? (
          <Text variant="h2" color="gold" testID="charter-total-value">
            {format.number(data.total.value)}
          </Text>
        ) : (
          <Text variant="caption" color="secondary" testID="charter-total-suppressed">
            {t('learn:charter.totalSuppressed')}
          </Text>
        )}
      </Card>

      <Card style={{ gap: theme.spacing[2] }} testID="charter-names">
        <Text variant="h3">{t('learn:charter.namesTitle')}</Text>
        <Text variant="caption" color="secondary">
          {t('learn:charter.namesNote')}
        </Text>
        {(data?.names.length ?? 0) === 0 ? (
          <Text variant="caption" color="tertiary" testID="charter-names-empty">
            {t('learn:charter.namesEmpty')}
          </Text>
        ) : (
          <View style={{ gap: theme.spacing[1] }}>
            {data?.names.map((name) => (
              <Text key={name} variant="body" color="secondary">
                {name}
              </Text>
            ))}
          </View>
        )}
      </Card>

      <Button
        variant="secondary"
        fullWidth
        leftIcon="info"
        label={t('learn:impact.screen.title')}
        onPress={() => router.push(href(ROUTES.impact.root))}
        testID="charter-open-impact"
      />
    </InitiativeScaffold>
  );
}
