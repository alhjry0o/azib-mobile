import { act, renderHook } from '@testing-library/react-native';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
import { useOnlineManager } from '../useOnlineManager';

type Listener = (state: { isConnected: boolean | null }) => void;

// onlineManager is a MODULE SINGLETON (verified in the compiled source), so one
// render covers the whole lifecycle.
//
// The mock MUST model NetInfo's real contract: unsubscribe STOPS delivery.
// setOnline is an unguarded public method, so invoking a captured callback by
// hand always mutates state — that would measure the mock, not the hook.
// Clearing the captured listener on unsubscribe makes the post-unmount
// assertion mean what it claims.
describe('useOnlineManager (P20.2 network recovery)', () => {
  it('propagates connectivity, treats null as offline, and detaches on unmount', async () => {
    let listener: Listener | null = null;
    const unsubscribe = jest.fn();
    (NetInfo.addEventListener as jest.Mock).mockImplementation((cb: Listener) => {
      listener = cb;
      return () => {
        unsubscribe();
        listener = null;
      };
    });
    onlineManager.setOnline(true);

    const { unmount } = await renderHook(() => useOnlineManager());

    expect(NetInfo.addEventListener).toHaveBeenCalled();
    expect(listener).not.toBeNull();

    await act(async () => {
      listener?.({ isConnected: false });
    });
    expect(onlineManager.isOnline()).toBe(false);

    await act(async () => {
      listener?.({ isConnected: true });
    });
    expect(onlineManager.isOnline()).toBe(true);

    // Unknown connectivity must never be treated as online.
    await act(async () => {
      listener?.({ isConnected: null });
    });
    expect(onlineManager.isOnline()).toBe(false);

    await act(async () => {
      listener?.({ isConnected: true });
    });
    expect(onlineManager.isOnline()).toBe(true);

    expect(unsubscribe).not.toHaveBeenCalled();
    await unmount();
    await act(async () => {});

    // Direct proof FIRST — most diagnostic if it ever fails.
    expect(unsubscribe).toHaveBeenCalledTimes(1);
    expect(listener).toBeNull();

    // Behavioural proof: a detached listener can no longer move the state.
    await act(async () => {
      listener?.({ isConnected: false });
    });
    expect(onlineManager.isOnline()).toBe(true);
  });
});
