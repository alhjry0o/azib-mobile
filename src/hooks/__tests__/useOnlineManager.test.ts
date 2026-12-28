import { act, renderHook } from '@testing-library/react-native';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
import { useOnlineManager } from '../useOnlineManager';

type Listener = (state: { isConnected: boolean | null }) => void;

describe('useOnlineManager (P20.2 network recovery)', () => {
  let listener: Listener | null = null;
  let unsubscribe: jest.Mock;

  beforeEach(() => {
    listener = null;
    unsubscribe = jest.fn();
    (NetInfo.addEventListener as jest.Mock).mockImplementation((cb: Listener) => {
      listener = cb;
      return unsubscribe;
    });
    onlineManager.setOnline(true);
  });

  it('subscribes to NetInfo and propagates connectivity to the query online manager', async () => {
    const { unmount } = await renderHook(() => useOnlineManager());
    expect(NetInfo.addEventListener).toHaveBeenCalled();

    act(() => listener?.({ isConnected: false }));
    expect(onlineManager.isOnline()).toBe(false);

    act(() => listener?.({ isConnected: true }));
    expect(onlineManager.isOnline()).toBe(true);

    await unmount();
  });

  it('detaches the NetInfo listener on unmount (no leak)', async () => {
    const { unmount } = await renderHook(() => useOnlineManager());
    expect(unsubscribe).not.toHaveBeenCalled();
    await unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
  
  it('treats unknown connectivity (null) as offline-safe boolean', async () => {
    const { unmount } = await renderHook(() => useOnlineManager());
    act(() => listener?.({ isConnected: null }));
    expect(onlineManager.isOnline()).toBe(false);
    await unmount();
  });
});
