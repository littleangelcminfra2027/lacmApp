import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

export interface PeriodNavigatorProps {
  label: string;
  onPrevious: () => void;
  onNext: () => void;
  /** E.g. no moving past today. */
  nextDisabled?: boolean;
}

/** "‹ Today, Wed 16 Dec ›" style row to step through days or weeks. */
export function PeriodNavigator({
  label,
  onPrevious,
  onNext,
  nextDisabled = false,
}: PeriodNavigatorProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onPrevious}
        accessibilityRole="button"
        accessibilityLabel={t('common.previous')}
        style={styles.arrow}
      >
        <ChevronLeft size={20} color={colors.primary} />
      </Pressable>
      <View style={styles.label} accessibilityLiveRegion="polite">
        <CalendarDays size={16} color={colors.primary} />
        <AppText variant="bodyStrong" numberOfLines={1}>
          {label}
        </AppText>
      </View>
      <Pressable
        onPress={onNext}
        disabled={nextDisabled}
        accessibilityRole="button"
        accessibilityLabel={t('common.next')}
        accessibilityState={{ disabled: nextDisabled }}
        style={[styles.arrow, nextDisabled && styles.disabled]}
      >
        <ChevronRight size={20} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  arrow: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
