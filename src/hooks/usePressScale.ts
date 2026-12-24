import {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { DURATION } from '@/theme';

const PRESSED_SCALE = 0.97;
const TIMING = { duration: DURATION.press, reduceMotion: ReduceMotion.System };

/**
 * A small shrink while a button or card is held down. The scale runs on the UI
 * thread, so it responds at once even while JavaScript is busy.
 */
export function usePressScale() {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  return {
    animatedStyle,
    onPressIn: () => {
      scale.value = withTiming(PRESSED_SCALE, TIMING);
    },
    onPressOut: () => {
      scale.value = withTiming(1, TIMING);
    },
  };
}
