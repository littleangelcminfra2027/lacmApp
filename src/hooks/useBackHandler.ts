import { useEffect } from 'react';
import { BackHandler } from 'react-native';

/**
 * Runs `onBack` for Android's back button or gesture. For screens with no
 * screen behind them, where back would otherwise close the app.
 */
export function useBackHandler(onBack: () => void): void {
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [onBack]);
}
