import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, radius, spacing } from '@/theme';
import { formatShortDate, parseIsoDate, upcomingIsoDates } from '@/utils/date';

import { AppText } from './AppText';

export interface DayStripPickerProps {
  /** ISO date, e.g. "2026-12-22". */
  value: string;
  onChange: (isoDate: string) => void;
  /** How many days from today to offer. */
  dayCount: number;
  /** Shown on today's tile in place of its weekday, e.g. "Today". */
  todayLabel: string;
  accessibilityLabel: string;
}

/** Scrolling row of the coming days; tap a day to pick it. */
export function DayStripPicker({
  value,
  onChange,
  dayCount,
  todayLabel,
  accessibilityLabel,
}: DayStripPickerProps) {
  const { i18n } = useTranslation();
  const days = useMemo(() => upcomingIsoDates(dayCount), [dayCount]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
    >
      {days.map((day, index) => {
        const selected = day === value;
        const date = parseIsoDate(day);
        const topLine =
          index === 0
            ? todayLabel
            : date.toLocaleDateString(i18n.language, { weekday: 'short' });
        return (
          <Pressable
            key={day}
            onPress={() => onChange(day)}
            accessibilityRole="radio"
            accessibilityLabel={formatShortDate(day, i18n.language)}
            accessibilityState={{ checked: selected }}
            style={[styles.day, selected && styles.selected]}
          >
            <AppText variant="tiny" color={selected ? 'textOnPrimary' : 'textSecondary'}>
              {topLine}
            </AppText>
            <AppText
              variant="subheading"
              color={selected ? 'textOnPrimary' : 'textPrimary'}
            >
              {date.getDate()}
            </AppText>
            <AppText variant="tiny" color={selected ? 'textOnPrimary' : 'textSecondary'}>
              {date.toLocaleDateString(i18n.language, { month: 'short' })}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
  },
  day: {
    width: 58,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
});
