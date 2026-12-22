import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components';
import { spacing } from '@/theme';

export interface MoneyRowProps {
  label: string;
  value: string;
  /** Bold, for a total. */
  strong?: boolean;
  /** Green, for what the vendor receives. */
  positive?: boolean;
}

/** A label on the left and an amount on the right, as on an invoice. */
export function MoneyRow({
  label,
  value,
  strong = false,
  positive = false,
}: MoneyRowProps) {
  const variant = strong ? 'bodyStrong' : 'body';
  const color = positive ? 'success' : 'textPrimary';
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}, ${value}`}>
      <AppText
        variant={variant}
        color={positive ? 'success' : 'textSecondary'}
        style={styles.flex}
      >
        {label}
      </AppText>
      <AppText variant={variant} color={color}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  flex: {
    flex: 1,
  },
});
