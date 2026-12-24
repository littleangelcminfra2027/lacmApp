import { IndianRupee } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, IconTile } from '@/components';
import { spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import type { Payment } from '../api/types';

/** A payment the company made, e.g. "Shekhawati Cranes · WO-2411-074 · paid 10 Dec". */
export function PaymentRow({ payment }: { payment: Payment }) {
  const { t, i18n } = useTranslation();
  const date = formatShortDate(payment.paidOn, i18n.language);

  return (
    <View style={styles.row}>
      <IconTile icon={IndianRupee} size={36} />
      <View style={styles.flex}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {payment.vendorName}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {payment.workOrderCode
            ? t('contracts.paidFor', { code: payment.workOrderCode, date })
            : t('contracts.advancePaid', { date })}
        </AppText>
      </View>
      <AppText variant="bodyStrong">{formatRupees(payment.amountRupees)}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
