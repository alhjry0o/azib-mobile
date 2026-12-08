import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Icon, ListItem } from '@/components/ui';
import { featureFlags } from '@/config';
import { ROUTES, href } from '@/constants/routes';
import { useTheme } from '@/theme';

export function StaffShortcutSection() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  // P17.1: the entry point disappears with the flag. HomeScreen is untouched
  // and simply renders nothing here.
  if (!featureFlags.FEATURE_STAFF_CONSOLE) return null;

  return (
    <ListItem
      variant="card"
      style={{ marginHorizontal: theme.spacing[4] }}
      title={t('home:roles.staff.title')}
      subtitle={t('home:roles.staff.description')}
      leading={<Icon name="shield" size={20} />}
      onPress={() => router.navigate(href(ROUTES.staff))}
      testID="role-staff"
    />
  );
}
