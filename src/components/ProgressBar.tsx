import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { colors, radius } from '@/theme';

export interface ProgressBarProps {
  /** 0 to 100. */
  percent: number;
  tone?: 'primary' | 'accent';
}

const FILL_MS = 500;

/** Thin rounded bar, e.g. work done on a site or budget spent. Fills in smoothly. */
export function ProgressBar({ percent, tone = 'primary' }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const filled = useSharedValue(0);

  useEffect(() => {
    filled.value = withTiming(clamped / 100, {
      duration: FILL_MS,
      reduceMotion: ReduceMotion.System,
    });
  }, [clamped, filled]);

  // Scaling the fill moves no layout, unlike animating its width.
  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: filled.value }],
  }));

  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
    >
      <Animated.View
        style={[
          styles.fill,
          { backgroundColor: tone === 'primary' ? colors.primaryLight : colors.accent },
          fillStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    height: '100%',
    borderRadius: radius.pill,
    transformOrigin: 'left',
  },
});
