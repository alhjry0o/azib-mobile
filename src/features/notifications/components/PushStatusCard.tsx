// Honest push status. Never claims remote push works in this build.
import { useTranslation } from 'react-i18next';
import { Badge, Card, Text } from '@/components/ui';
import { useTheme } from '@/theme';

export interface PushStatusCardProps {
  readonly reasonKey: string;
  readonly testID?: string;
}

export function PushStatusCard({ reasonKey, testID }: PushStatusCardProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <Card style={{ gap: theme.spacing[2] }} testID={testID}>
      <Text variant="h3">{t('common:notifications.preferences.pushStatus')}</Text>
      <Badge
        variant="pending"
        size="sm"
        label={t('common:notifications.preferences.pushNotConnected')}
        testID={testID ? `${testID}-badge` : undefined}
      />
      <Text variant="body" color="secondary" testID={testID ? `${testID}-reason` : undefined}>
        {t(reasonKey)}
      </Text>
    </Card>
  );
}
