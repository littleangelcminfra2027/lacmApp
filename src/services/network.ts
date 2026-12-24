import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';

/**
 * Tells React Query when the phone goes on or offline, so queries pause
 * instead of failing and run again as soon as the connection is back.
 */
export function connectOnlineManager(): void {
  onlineManager.setEventListener(setOnline =>
    NetInfo.addEventListener(state => {
      // isConnected is null while NetInfo is still checking; treat that as online.
      setOnline(state.isConnected !== false);
    }),
  );
}

/** Asks NetInfo to check the connection again, e.g. from a "Retry" button. */
export async function refreshConnection(): Promise<void> {
  await NetInfo.refresh();
}
