import { useRef, useState } from 'react';
import {
  PanResponder,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type LayoutChangeEvent,
} from 'react-native';

import { colors, radius, shadows, spacing } from '@/theme';

import { AppText } from './AppText';

export interface RangeValue {
  min: number;
  max: number;
}

export interface RangeSliderProps {
  /** The lowest and highest values the slider allows. */
  bounds: RangeValue;
  step: number;
  value: RangeValue;
  onChange: (value: RangeValue) => void;
  formatValue: (value: number) => string;
  /** Read out for each thumb, e.g. "Lowest daily rate". */
  minLabel: string;
  maxLabel: string;
}

const THUMB_SIZE = 28;

/** Rounds to the nearest step and keeps the value inside the bounds. */
function snapTo(raw: number, bounds: RangeValue, step: number): number {
  const stepped = bounds.min + Math.round((raw - bounds.min) / step) * step;
  return Math.min(bounds.max, Math.max(bounds.min, stepped));
}

/** Moves one thumb without letting it pass the other. */
function moveThumb(range: RangeValue, thumb: keyof RangeValue, to: number): RangeValue {
  return thumb === 'min'
    ? { min: Math.min(to, range.max), max: range.max }
    : { min: range.min, max: Math.max(to, range.min) };
}

/**
 * A two-thumb slider for a range, like a daily rate (design 54). Thumbs move
 * by dragging, or by swiping up and down with a screen reader. The new
 * range is sent when a drag ends, so the list behind doesn't reload while
 * the finger moves.
 */
export function RangeSlider({
  bounds,
  step,
  value,
  onChange,
  formatValue,
  minLabel,
  maxLabel,
}: RangeSliderProps) {
  const [width, setWidth] = useState(0);
  const [draft, setDraft] = useState<RangeValue | null>(null);
  const shown = draft ?? value;

  // Pan handlers are made once, so they read the latest props and state from a ref.
  const latest = useRef({ width, shown, draft, bounds, step, onChange });
  latest.current = { width, shown, draft, bounds, step, onChange };

  const span = bounds.max - bounds.min;
  const toX = (amount: number) =>
    span === 0 ? 0 : ((amount - bounds.min) / span) * width;

  const responders = useRef(
    (['min', 'max'] as const).map(thumb => {
      let start = 0;
      return PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          start = latest.current.shown[thumb];
        },
        onPanResponderMove: (_event, gesture) => {
          const {
            width: trackWidth,
            shown: current,
            bounds: range,
            step: by,
          } = latest.current;
          if (trackWidth === 0) {
            return;
          }
          const raw = start + (gesture.dx / trackWidth) * (range.max - range.min);
          setDraft(moveThumb(current, thumb, snapTo(raw, range, by)));
        },
        onPanResponderRelease: () => {
          const { draft: moved } = latest.current;
          if (moved) {
            latest.current.onChange(moved);
          }
          setDraft(null);
        },
        onPanResponderTerminate: () => setDraft(null),
      });
    }),
  ).current;

  const nudge = (thumb: keyof RangeValue, event: AccessibilityActionEvent) => {
    const direction = event.nativeEvent.actionName === 'increment' ? 1 : -1;
    onChange(
      moveThumb(value, thumb, snapTo(value[thumb] + direction * step, bounds, step)),
    );
  };

  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View style={styles.container}>
      <View style={styles.labels}>
        <AppText variant="bodyStrong">{formatValue(shown.min)}</AppText>
        <AppText variant="bodyStrong">{formatValue(shown.max)}</AppText>
      </View>
      <View style={styles.trackArea} onLayout={onLayout}>
        <View style={styles.track} />
        <View
          style={[
            styles.fill,
            { left: toX(shown.min), width: toX(shown.max) - toX(shown.min) },
          ]}
        />
        {(['min', 'max'] as const).map((thumb, index) => (
          <View
            key={thumb}
            {...responders[index]?.panHandlers}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={thumb === 'min' ? minLabel : maxLabel}
            accessibilityValue={{ text: formatValue(shown[thumb]) }}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={event => nudge(thumb, event)}
            hitSlop={spacing.md}
            style={[styles.thumb, { left: toX(shown[thumb]) - THUMB_SIZE / 2 }]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trackArea: {
    height: THUMB_SIZE,
    justifyContent: 'center',
    marginHorizontal: THUMB_SIZE / 2,
  },
  track: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  fill: {
    position: 'absolute',
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  thumb: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
});
