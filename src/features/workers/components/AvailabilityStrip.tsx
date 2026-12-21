import type { ParseKeys } from 'i18next';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, spacing, type ColorName } from '@/theme';

import type { DayStatus, WorkerAvailabilityDay } from '../api/types';

const STATUS_STYLE: Record<
  DayStatus,
  { background: string; text: ColorName; label: ParseKeys }
> = {
  free: { background: colors.successSoft, text: 'success', label: 'workers.free' },
  busy: { background: colors.dangerSoft, text: 'danger', label: 'workers.busy' },
  off: { background: colors.background, text: 'textMuted', label: 'workers.off' },
};

/** The next seven days, coloured by whether the worker is free. */
export function AvailabilityStrip({ days }: { days: WorkerAvailabilityDay[] }) {
  const { t, i18n } = useTranslation();

  return (
    <View style={styles.row}>
      {days.map(day => {
        const date = new Date(`${day.date}T00:00:00`);
        const { background, text, label } = STATUS_STYLE[day.status];
        return (
          <View
            key={day.date}
            style={[styles.day, { backgroundColor: background }]}
            accessible
            accessibilityLabel={`${date.toLocaleDateString(i18n.language, {
              weekday: 'long',
              day: 'numeric',
            })}: ${t(label)}`}
          >
            <AppText variant="tiny" color={text}>
              {date.toLocaleDateString(i18n.language, { weekday: 'short' })}
            </AppText>
            <AppText variant="subheading" color={text}>
              {date.getDate()}
            </AppText>
            <AppText variant="tiny" color={text}>
              {t(label)}
            </AppText>
          </View>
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
  day: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
});
