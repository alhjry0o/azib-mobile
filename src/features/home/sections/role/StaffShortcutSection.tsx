// Staff group guard. UI convenience only; real enforcement is RLS (P18).
// Requires an explicit staff role on the session (P06 delivers roles).
// P17.1: FEATURE_STAFF_CONSOLE hides the whole group. The flag grants nothing —
// the role check below is unchanged and still denies by default.
import { Redirect, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { ErrorState, NotConnectedState, Screen } from '@/components/ui';
import { ForbiddenView, GateLoading } from '@/components/shell';
import { featureFlags } from '@/config';
import { ROUTES, href } from '@/constants/routes';
import { hasStaffRole } from './routing';
import { useSession } from './use-session';
import { useShellGate } from './use-shell-gate';

export function StaffLayoutGate() {
  const gate = useShellGate();
  const session = useSession();
  const { t } = useTranslation();

  if (!featureFlags.FEATURE_STAFF_CONSOLE) {
    return <Redirect href={href(ROUTES.notFound)} />;
  }
  if (gate.status === 'loading') return <GateLoading />;
  if (gate.status === 'onboarding') return <Redirect href={href(ROUTES.onboarding)} />;
  if (gate.status === 'auth') return <Redirect href={href(ROUTES.signIn)} />;
  if (gate.status === 'verify') return <Redirect href={href(ROUTES.auth.verify)} />;
  if (gate.status === 'not-connected') {
    return (
      <Screen testID="staff-not-connected" style={styles.center}>
        <NotConnectedState
          title={t('common:shell.notConnected.title')}
          description={t('common:shell.notConnected.description')}
          onRetry={gate.refetch}
        />
      </Screen>
    );
  }
  if (gate.status === 'error') {
    return (
      <Screen testID="staff-error" style={styles.center}>
        <ErrorState
          title={t('common:shell.error.title')}
          description={t('common:shell.error.description')}
          onRetry={gate.refetch}
        />
      </Screen>
    );
  }

  const user = session.result?.ok ? session.result.value?.user : null;
  if (!user || !hasStaffRole(user)) {
    return <ForbiddenView />;
  }
  return <Stack screenOptions={{ headerShown: false }} />;
}

const styles = StyleSheet.create({
  center: { justifyContent: 'center' },
});
