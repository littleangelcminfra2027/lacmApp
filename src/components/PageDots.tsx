import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

export interface PageDotsProps {
  count: number;
  activeIndex: number;
  /** Use light dots on dark backgrounds. */
  light?: boolean;
}

export function PageDots({ count, activeIndex, light = false }: PageDotsProps) {
  return (
    <View
      style={styles.row}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: count, now: activeIndex + 1 }}
    >
      {Array.from({ length: count }, (_, index) => {
        const active = index === activeIndex;
        return (
          <View
            key={index}
            style={[
              styles.dot,
              light ? styles.dotLight : styles.dotDark,
              active && styles.active,
              active && (light ? styles.activeLight : styles.activeDark),
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
  },
  dotDark: {
    backgroundColor: colors.borderStrong,
  },
  dotLight: {
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  active: {
    width: 20,
  },
  activeDark: {
    backgroundColor: colors.primary,
  },
  activeLight: {
    backgroundColor: colors.accent,
  },
});
