import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, radius, shadows, spacing } from '@/theme';
import { parseIsoDate, toIsoDate } from '@/utils/date';
import { formatWeekday } from '@/utils/format';

import { AppText } from './AppText';
import { Button } from './Button';

/** Monday first, as Indian calendars usually show. Values match Date#getDay(). */
const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 0] as const;

export interface DatePickerFieldProps {
  label: string;
  /** ISO date, e.g. "2027-01-05", or '' when nothing is picked yet. */
  value: string;
  onChange: (isoDate: string) => void;
  /** Earliest and latest days that can be picked, as ISO dates. */
  minDate?: string;
  maxDate?: string;
  placeholder?: string;
  error?: string;
}

/** Days shown for a month: blanks before the 1st so it lands under its weekday. */
function monthCells(year: number, month: number): (number | null)[] {
  const firstWeekday = new Date(year, month, 1).getDay();
  const leadingBlanks = (firstWeekday + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
}

/**
 * A field that shows a date and opens a month calendar to change it.
 * Built in JS so it needs no native date picker library.
 */
export function DatePickerField({
  label,
  value,
  onChange,
  minDate,
  maxDate,
  placeholder,
  error,
}: DatePickerFieldProps) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const initial = value ? parseIsoDate(value) : new Date();
  const [shown, setShown] = useState({
    year: initial.getFullYear(),
    month: initial.getMonth(),
  });

  const displayValue = value
    ? parseIsoDate(value).toLocaleDateString(i18n.language, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : placeholder;

  const openCalendar = () => {
    const start = value ? parseIsoDate(value) : new Date();
    setShown({ year: start.getFullYear(), month: start.getMonth() });
    setOpen(true);
  };

  const moveMonth = (step: number) => {
    const next = new Date(shown.year, shown.month + step, 1);
    setShown({ year: next.getFullYear(), month: next.getMonth() });
  };

  const isAllowed = (isoDate: string) =>
    (!minDate || isoDate >= minDate) && (!maxDate || isoDate <= maxDate);

  const monthTitle = new Date(shown.year, shown.month, 1).toLocaleDateString(
    i18n.language,
    { month: 'long', year: 'numeric' },
  );

  return (
    <View style={styles.container}>
      <AppText variant="label" color="textSecondary">
        {label}
      </AppText>
      <Pressable
        onPress={openCalendar}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: displayValue }}
        style={[styles.field, error ? styles.fieldError : null]}
      >
        <CalendarDays size={18} color={colors.textMuted} />
        <AppText
          color={value ? 'textPrimary' : 'textMuted'}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={styles.value}
        >
          {displayValue}
        </AppText>
      </Pressable>
      {error ? (
        <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          style={styles.backdrop}
          onPress={() => setOpen(false)}
          accessibilityLabel={t('common.cancel')}
        >
          {/* Stops taps inside the calendar from closing it. */}
          <Pressable style={styles.sheet} onPress={() => undefined}>
            <View style={styles.monthRow}>
              <Pressable
                onPress={() => moveMonth(-1)}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={t('common.previous')}
              >
                <ChevronLeft size={22} color={colors.primary} />
              </Pressable>
              <AppText variant="subheading" accessibilityRole="header">
                {monthTitle}
              </AppText>
              <Pressable
                onPress={() => moveMonth(1)}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={t('common.next')}
              >
                <ChevronRight size={22} color={colors.primary} />
              </Pressable>
            </View>

            <View style={styles.grid}>
              {WEEK_DAYS.map(day => (
                <View key={`weekday-${day}`} style={styles.cell}>
                  <AppText variant="tiny" color="textMuted">
                    {formatWeekday(day, i18n.language)}
                  </AppText>
                </View>
              ))}
              {monthCells(shown.year, shown.month).map((day, index) => {
                if (day === null) {
                  return <View key={`blank-${index}`} style={styles.cell} />;
                }
                const isoDate = toIsoDate(new Date(shown.year, shown.month, day));
                const selected = isoDate === value;
                const allowed = isAllowed(isoDate);
                return (
                  <Pressable
                    key={isoDate}
                    disabled={!allowed}
                    onPress={() => {
                      onChange(isoDate);
                      setOpen(false);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected, disabled: !allowed }}
                    accessibilityLabel={parseIsoDate(isoDate).toLocaleDateString(
                      i18n.language,
                      { day: 'numeric', month: 'long', year: 'numeric' },
                    )}
                    style={styles.cell}
                  >
                    <View style={[styles.day, selected && styles.daySelected]}>
                      <AppText
                        variant="label"
                        color={
                          selected
                            ? 'textOnPrimary'
                            : allowed
                            ? 'textPrimary'
                            : 'textMuted'
                        }
                      >
                        {day}
                      </AppText>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Button
              title={t('common.cancel')}
              onPress={() => setOpen(false)}
              variant="ghost"
              size="md"
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  fieldError: {
    borderColor: colors.danger,
  },
  value: {
    flex: 1,
    fontSize: 17,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.overlay,
  },
  sheet: {
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daySelected: {
    backgroundColor: colors.primary,
  },
});
