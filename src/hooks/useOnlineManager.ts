// P20.2 — wires React Native connectivity (NetInfo) into TanStack Query's
// onlineManager so `refetchOnReconnect` (default true) actually fires on device.
// Without this, RN has no browser online/offline events and automatic recovery
// from a network error never triggers. Mounted once in ShellBanners (the global
// banner host). No new dependency: onlineManager ships with @tanstack/react-query.
import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';

export function useOnlineManager(): void {
  useEffect(() => {
    const cleanup = onlineManager.setEventListener((setOnline) =>
      NetInfo.addEventListener((state) => {
        setOnline(Boolean(state.isConnected));
      }),
    );
    return cleanup;
  }, []);
}
