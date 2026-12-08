// Honest deferral notice (P17 Lite). Administration lives in the separate
// AZIB Admin project. No queues, no review actions, no fake buttons here.
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { Badge, Button, Card, Screen, Text } from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { useTheme } from '@/theme';

export interface StaffConsoleNoticeProps {
  readonly testID?: string;
}

export function StaffConsoleNotice({ testID = 'staff-screen' }: StaffConsoleNoticeProps) {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <Screen
      scroll
      testID={testID}
      contentStyle={{ gap: theme.spacing[4], paddingBottom: theme.spacing[10] }}
    >
      <Text variant="h1" style={styles.title}>
        {t('staff:deferred.title')}
      </Text>
      <Badge variant="demo" label={t('common:demo.badge')} testID="staff-demo-badge" />
      <Card style={{ gap: theme.spacing[2] }} testID="staff-deferred-card">
        <Text variant="body">{t('staff:deferred.body')}</Text>
        <Text variant="body" color="secondary" testID="staff-admin-note">
          {t('staff:deferred.adminNote')}
        </Text>
        <Text variant="caption" color="secondary" testID="staff-no-queues">
          {t('staff:deferred.noQueues')}
        </Text>
      </Card>
      <Button
        variant="secondary"
        fullWidth
        leftIcon="arrowLeft"
        label={t('common:shell.placeholder.backHome')}
        onPress={() => router.replace(href(ROUTES.tabs.home))}
        testID="staff-back-home"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 16 },
});
