import { Minus, Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

export interface NumberStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Text shown for the value, e.g. "12 yrs". Defaults to the number. */
  formatValue?: (value: number) => string;
  accessibilityLabel: string;
}

/** − value + control for small whole numbers such as years of experience. */
export function NumberStepper({
  value,
  onChange,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  formatValue = String,
  accessibilityLabel,
}: NumberStepperProps) {
  const { t } = useTranslation();

  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min, max, now: value, text: formatValue(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={event =>
        onChange(
          event.nativeEvent.actionName === 'increment'
            ? Math.min(max, value + 1)
            : Math.max(min, value - 1),
        )
      }
    >
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        accessibilityLabel={t('common.decrease')}
        style={[styles.button, value <= min && styles.disabled]}
      >
        <Minus size={18} color={colors.primary} />
      </Pressable>
      <AppText variant="bodyStrong" style={styles.value}>
        {formatValue(value)}
      </AppText>
      <Pressable
        onPress={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        accessibilityLabel={t('common.increase')}
        style={[styles.button, styles.buttonPrimary, value >= max && styles.disabled]}
      >
        <Plus size={18} color={colors.textOnPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.xs,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  disabled: {
    opacity: 0.4,
  },
  value: {
    flex: 1,
    textAlign: 'center',
  },
});
