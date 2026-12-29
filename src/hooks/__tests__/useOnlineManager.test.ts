import { act, renderHook } from '@testing-library/react-native';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
import { useOnlineManager } from '../useOnlineManager';

type Listener = (state: { isConnected: boolean | null }) => void;

// onlineManager is a MODULE SINGLETON, so one render for the whole lifecycle.
// The no-leak proof is BEHAVIOURAL: after unmount a detached listener must no
// longer be able to move the singleton's online state. That is stricter than
// counting cleanup calls, and independent of who owns the cleanup.
describe('useOnlineManager (P20.2 network recovery)', () => {
  it('propagates connectivity, treats null as offline, and stops propagating after unmount', async () => {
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

    await unmount();
    // Flush any pending passive-effect destroy before asserting detachment.
    await act(async () => {});

    // BEHAVIOURAL no-leak proof: a detached listener cannot move the state.
    await act(async () => {
      listener?.({ isConnected: false });
    });
    expect(onlineManager.isOnline()).toBe(true);

    expect(unsubscribe).toHaveBeenCalled();
  });
});
