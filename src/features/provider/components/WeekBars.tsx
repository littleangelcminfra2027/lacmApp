import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { formatRupees } from '@/utils/format';

import type { WeekTotal } from '../utils/earnings';

const BAR_MAX_HEIGHT = 96;
const EMPTY_BAR_HEIGHT = 4;

export interface WeekBarsProps {
  weeks: readonly WeekTotal[];
  /** Short month name for the labels, e.g. "Dec". */
  monthShort: string;
  /** The bar for the week that holds today, drawn in gold; -1 for none. */
  currentIndex: number;
}

/** Four weekly bars on the earnings screen (design screen 34). */
export function WeekBars({ weeks, monthShort, currentIndex }: WeekBarsProps) {
  const { t } = useTranslation();
  const highest = Math.max(...weeks.map(week => week.amount), 1);

  return (
    <View style={styles.row}>
      {weeks.map((week, index) => {
        const range = t('provider.weekRange', {
          from: week.firstDay,
          to: week.lastDay,
          month: monthShort,
        });
        const height =
          week.amount > 0
            ? Math.max(EMPTY_BAR_HEIGHT, (week.amount / highest) * BAR_MAX_HEIGHT)
            : EMPTY_BAR_HEIGHT;
        return (
          <View
            key={week.firstDay}
            style={styles.column}
            accessible
            accessibilityLabel={`${range}: ${formatRupees(week.amount)}`}
          >
            <AppText variant="tiny" color="textSecondary">
              {week.amount > 0 ? formatRupees(week.amount) : '–'}
            </AppText>
            <View
              style={[
                styles.bar,
                { height },
                index === currentIndex && styles.current,
                week.amount === 0 && styles.empty,
              ]}
            />
            <AppText variant="tiny" color="textSecondary" align="center">
              {range}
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
    alignItems: 'flex-end',
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  bar: {
    alignSelf: 'stretch',
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
    backgroundColor: colors.primary,
  },
  current: {
    backgroundColor: colors.accent,
  },
  empty: {
    backgroundColor: colors.border,
  },
});
