import { act, renderHook } from '@testing-library/react-native';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
import { useOnlineManager } from '../useOnlineManager';

type Listener = (state: { isConnected: boolean | null }) => void;

// onlineManager is a MODULE SINGLETON: its internal setup/cleanup survive
// between tests, so a second render inherits state left by the first. One
// render for the whole lifecycle removes that coupling AND matches how the
// hook actually lives (mounted once in ShellBanners). Every behaviour is
// still asserted — nothing is dropped or weakened.
describe('useOnlineManager (P20.2 network recovery)', () => {
  it('propagates connectivity, treats null as offline, and detaches on unmount', async () => {
    let listener: Listener | null = null;
    const unsubscribe = jest.fn();
    (NetInfo.addEventListener as jest.Mock).mockImplementation((cb: Listener) => {
      listener = cb;
      return unsubscribe;
    });
    onlineManager.setOnline(true);

    const { unmount } = await renderHook(() => useOnlineManager());

    expect(NetInfo.addEventListener).toHaveBeenCalled();
    expect(listener).not.toBeNull();

    act(() => listener?.({ isConnected: false }));
    expect(onlineManager.isOnline()).toBe(false);

    act(() => listener?.({ isConnected: true }));
    expect(onlineManager.isOnline()).toBe(true);

    // Unknown connectivity must never be treated as online.
    act(() => listener?.({ isConnected: null }));
    expect(onlineManager.isOnline()).toBe(false);

    expect(unsubscribe).not.toHaveBeenCalled();
    await unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});
