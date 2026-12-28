import { StyleSheet, View } from 'react-native';
import { useOnlineManager } from '@/hooks/useOnlineManager';
import { DemoBanner } from './DemoBanner';
import { OfflineBanner } from './OfflineBanner';

export function ShellBanners() {
  // P20.2 — global network recovery: reconnecting refetches active queries.
  useOnlineManager();
  return (
    <View style={styles.container} pointerEvents="box-none">
      <OfflineBanner />
      <DemoBanner />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 2 },
});
