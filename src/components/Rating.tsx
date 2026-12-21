import { Star } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

import { AppText } from './AppText';

export interface RatingProps {
  value: number;
  reviewCount?: number;
}

export function Rating({ value, reviewCount }: RatingProps) {
  return (
    <View style={styles.row} accessibilityLabel={`${value.toFixed(1)} / 5`}>
      <Star size={13} color={colors.accent} fill={colors.accent} />
      <AppText variant="label">{value.toFixed(1)}</AppText>
      {reviewCount !== undefined ? (
        <AppText variant="caption" color="textMuted">
          ({reviewCount})
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
});
