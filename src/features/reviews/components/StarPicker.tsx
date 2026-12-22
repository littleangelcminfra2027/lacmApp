import { Star } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { colors, DURATION, spacing } from '@/theme';

import { RATINGS, type Rating } from '../constants/reviews';

const STAR_SIZE = 40;
const BOUNCE = { duration: DURATION.fast / 2, reduceMotion: ReduceMotion.System };

interface StarButtonProps {
  rating: Rating;
  filled: boolean;
  onPick: (rating: Rating) => void;
}

function StarButton({ rating, filled, onPick }: StarButtonProps) {
  const { t } = useTranslation();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const pick = () => {
    scale.value = withSequence(withTiming(1.25, BOUNCE), withTiming(1, BOUNCE));
    onPick(rating);
  };

  return (
    <Pressable
      onPress={pick}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={t('reviews.starLabel', { count: rating })}
      accessibilityState={{ selected: filled }}
    >
      <Animated.View style={animatedStyle}>
        <Star
          size={STAR_SIZE}
          color={filled ? colors.accent : colors.borderStrong}
          fill={filled ? colors.accent : colors.border}
        />
      </Animated.View>
    </Pressable>
  );
}

export interface StarPickerProps {
  /** 0 while nothing is picked. */
  value: number;
  onChange: (rating: Rating) => void;
}

/** Five big stars; the tapped one bounces a little. */
export function StarPicker({ value, onChange }: StarPickerProps) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {RATINGS.map(rating => (
        <StarButton
          key={rating}
          rating={rating}
          filled={rating <= value}
          onPick={onChange}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
});
