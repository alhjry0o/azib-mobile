import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Icon, ListItem, Screen, Text } from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { useTheme } from '@/theme';
import { EstimateNotice } from '../components/EstimateNotice';

export function ToolsHomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <Screen
      scroll
      testID="tools-screen"
      contentStyle={{ gap: theme.spacing[4], paddingBottom: theme.spacing[12] }}
    >
      <Text variant="h1" style={{ marginTop: theme.spacing[4] }}>
        {t('tools:hub.title')}
      </Text>
      <Text variant="body" color="secondary">
        {t('tools:hub.subtitle')}
      </Text>
      <EstimateNotice testID="tools-hub-estimate" />
      <ListItem
        variant="card"
        title={t('tools:hub.calculator')}
        subtitle={t('tools:hub.calculatorHint')}
        leading={<Icon name="creditCard" size={20} />}
        onPress={() => router.push(href(ROUTES.tools.calculator))}
        testID="tools-open-calculator"
      />
      <ListItem
        variant="card"
        title={t('tools:hub.guide')}
        subtitle={t('tools:hub.guideHint')}
        leading={<Icon name="checkCircle" size={20} />}
        onPress={() => router.push(href(ROUTES.tools.guide))}
        testID="tools-open-guide"
      />
    </Screen>
  );
}
