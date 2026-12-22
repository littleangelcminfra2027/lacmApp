import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { colors, radius, spacing } from '@/theme';

const PULSE_MS = 800;
const DIM_OPACITY = 0.45;

export interface SkeletonListProps {
  /** How many placeholder cards to show. */
  count?: number;
}

/**
 * Grey placeholder cards shown while a list loads (design 88). They gently
 * pulse on the UI thread; phones with animations turned off see them still.
 */
export function SkeletonList({ count = 3 }: SkeletonListProps) {
  const { t } = useTranslation();
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(DIM_OPACITY, { duration: PULSE_MS, reduceMotion: ReduceMotion.System }),
      -1,
      true,
    );
  }, [opacity]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View
      style={styles.list}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t('common.loading')}
    >
      {Array.from({ length: count }, (_, index) => (
        <Animated.View key={index} style={[styles.card, pulse]}>
          <View style={styles.thumb} />
          <View style={styles.lines}>
            <View style={[styles.line, styles.lineLong]} />
            <View style={[styles.line, styles.lineMedium]} />
            <View style={[styles.line, styles.lineShort]} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.border,
  },
  lines: {
    flex: 1,
    gap: spacing.sm,
    justifyContent: 'center',
  },
  line: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  lineLong: {
    width: '90%',
  },
  lineMedium: {
    width: '60%',
  },
  lineShort: {
    width: '40%',
  },
});
