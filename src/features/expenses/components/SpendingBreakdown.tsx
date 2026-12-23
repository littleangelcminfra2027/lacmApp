import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Card } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { formatRupees } from '@/utils/format';

import { GROUP_COLORS } from '../constants/expenses';
import type { MonthSpending } from '../utils/spending';

export interface SpendingBreakdownProps {
  monthLabel: string;
  spending: MonthSpending;
}

/** The month's total with a split bar and one line per group (design screen 30). */
export function SpendingBreakdown({ monthLabel, spending }: SpendingBreakdownProps) {
  const { t } = useTranslation();
  const shown = spending.groups.filter(group => group.amount > 0);

  return (
    <Card style={styles.card}>
      <AppText variant="caption" color="textSecondary">
        {monthLabel}
      </AppText>
      <AppText variant="display">{formatRupees(spending.total)}</AppText>

      {shown.length > 0 ? (
        <View style={styles.bar} importantForAccessibility="no-hide-descendants">
          {shown.map(group => (
            <View
              key={group.group}
              style={{
                flex: group.amount,
                backgroundColor: colors[GROUP_COLORS[group.group]],
              }}
            />
          ))}
        </View>
      ) : null}

      {spending.groups.map((group, index) => (
        <View
          key={group.group}
          style={[styles.row, index > 0 && styles.divider]}
          accessible
        >
          <View
            style={[
              styles.swatch,
              { backgroundColor: colors[GROUP_COLORS[group.group]] },
            ]}
          />
          <AppText variant="bodyStrong" style={styles.flex}>
            {t(`expenses.groups.${group.group}`)}
          </AppText>
          <AppText variant="caption" color="textSecondary" style={styles.percent}>
            {t('sites.percent', { value: group.percent })}
          </AppText>
          <AppText variant="bodyStrong" style={styles.amount}>
            {formatRupees(group.amount)}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  bar: {
    flexDirection: 'row',
    height: 12,
    gap: 2,
    marginVertical: spacing.sm,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  flex: {
    flex: 1,
  },
  percent: {
    width: 44,
    textAlign: 'right',
  },
  amount: {
    minWidth: 96,
    textAlign: 'right',
  },
});
