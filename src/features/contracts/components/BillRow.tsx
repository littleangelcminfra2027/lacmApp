import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Badge, Card } from '@/components';
import { spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import type { Bill } from '../api/types';
import { billTotals } from '../utils/money';

export interface BillRowProps {
  bill: Bill;
  onPress: () => void;
}

/** A vendor bill in the Contracts list: number, vendor, total and where it stands. */
export function BillRow({ bill, onPress }: BillRowProps) {
  const { t, i18n } = useTranslation();
  const { total } = billTotals(bill);
  const state =
    bill.status === 'pending'
      ? t('contracts.dueOn', { date: formatShortDate(bill.dueOn, i18n.language) })
      : t(`contracts.billStatus.${bill.status}`);

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${bill.number}, ${bill.vendorName}, ${formatRupees(
        total,
      )}, ${state}`}
      style={styles.card}
    >
      <View style={styles.row}>
        <AppText variant="caption" color="textSecondary">
          {`${bill.number} · ${bill.workOrderCode}`}
        </AppText>
        <Badge label={state} tone={bill.status === 'pending' ? 'accent' : 'success'} />
      </View>
      <View style={styles.row}>
        <AppText variant="bodyStrong" style={styles.flex} numberOfLines={1}>
          {bill.vendorName}
        </AppText>
        <AppText variant="bodyStrong">{formatRupees(total)}</AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
