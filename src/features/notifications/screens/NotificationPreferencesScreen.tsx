import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Switch, Text, TextInput } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useTheme } from '@/theme';
import { NotificationScaffold } from '../components/NotificationScaffold';
import { PushStatusCard } from '../components/PushStatusCard';
import { useNotificationPreferences } from '../hooks/use-notification-preferences';
import { categoryLabelKey } from '../state/preferences';

export function NotificationPreferencesScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const prefs = useNotificationPreferences();

  return (
    <NotificationScaffold
      testID="notification-preferences-screen"
      title={t('common:notifications.preferences.title')}
      subtitle={t('common:notifications.preferences.subtitle')}
      backTo={ROUTES.notifications.root}
    >
      <Card style={{ gap: theme.spacing[3] }} testID="prefs-master">
        <Switch
          value={prefs.masterEnabled}
          onValueChange={prefs.setMaster}
          label={t('common:notifications.preferences.master')}
          labelFirst
          testID="prefs-master-switch"
        />
      </Card>

      <PushStatusCard reasonKey={prefs.pushReasonKey} testID="prefs-push-status" />

      <Card style={{ gap: theme.spacing[3] }} testID="prefs-categories">
        <Text variant="h3">{t('common:notifications.preferences.channels')}</Text>
        {prefs.categories.map((category) => (
          <View key={category} style={{ gap: theme.spacing[2] }}>
            <Switch
              value={prefs.isEnabled(category)}
              onValueChange={(value) => prefs.setCategory(category, value)}
              disabled={!prefs.masterEnabled}
              label={t(categoryLabelKey(category))}
              labelFirst
              testID={`prefs-category-${category}`}
            />
            <Switch
              value={prefs.channelValue(category, 'inApp')}
              onValueChange={(value) => prefs.setChannel(category, 'inApp', value)}
              disabled={!prefs.masterEnabled}
              label={t('common:notifications.preferences.inApp')}
              labelFirst
              testID={`prefs-inapp-${category}`}
            />
            <Switch
              value={prefs.channelValue(category, 'push')}
              onValueChange={(value) => prefs.setChannel(category, 'push', value)}
              disabled={!prefs.masterEnabled}
              label={t('common:notifications.preferences.push')}
              labelFirst
              testID={`prefs-push-${category}`}
            />
          </View>
        ))}
      </Card>

      <Card style={{ gap: theme.spacing[3] }} testID="prefs-quiet">
        <Text variant="h3">{t('common:notifications.quietHours')}</Text>
        <Switch
          value={prefs.quiet.enabled}
          onValueChange={(value) => prefs.setQuiet({ enabled: value })}
          label={t('common:notifications.preferences.quietEnabled')}
          labelFirst
          testID="prefs-quiet-enabled"
        />
        <TextInput
          testID="prefs-quiet-from"
          label={t('common:notifications.preferences.quietFrom')}
          placeholder="22:00"
          value={prefs.quiet.from}
          onChangeText={(value) => prefs.setQuiet({ from: value })}
        />
        <TextInput
          testID="prefs-quiet-to"
          label={t('common:notifications.preferences.quietTo')}
          placeholder="07:00"
          value={prefs.quiet.to}
          onChangeText={(value) => prefs.setQuiet({ to: value })}
        />
        {prefs.quietValid ? null : (
          <Text variant="caption" color="accent" testID="prefs-quiet-invalid">
            {t('common:notifications.preferences.quietInvalid')}
          </Text>
        )}
        <Text variant="caption" color="secondary">
          {t('common:notifications.preferences.quietNote')}
        </Text>
      </Card>

      <Button
        fullWidth
        variant="secondary"
        loading={prefs.busy}
        label={t('common:notifications.preferences.requestPermission')}
        onPress={() => {
          void prefs.requestLocalPermission();
        }}
        testID="prefs-request-permission"
      />
      {prefs.error ? (
        <Text variant="caption" color="accent" testID="prefs-permission-error">
          {t('common:notifications.preferences.permissionUnavailable')}
        </Text>
      ) : null}
    </NotificationScaffold>
  );
}
