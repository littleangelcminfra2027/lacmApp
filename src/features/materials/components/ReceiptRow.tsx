import { Package } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, IconTile } from '@/components';
import { spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import type { MaterialReceipt } from '../api/types';
import { formatQuantity } from '../utils/stock';

/** One delivery in the "Received" list of the material log. */
export function ReceiptRow({ receipt }: { receipt: MaterialReceipt }) {
  const { t, i18n } = useTranslation();

  return (
    <View style={styles.row} accessible>
      <IconTile icon={Package} size={40} />
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {t('materials.receiptTitle', {
            material: t(`materials.types.${receipt.material}`),
            quantity: formatQuantity(receipt.quantity, i18n.language),
            unit: t(`materials.units.${receipt.unit}`),
          })}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {receipt.supplier}
        </AppText>
        <AppText variant="tiny" color="textMuted">
          {formatShortDate(receipt.date, i18n.language)}
        </AppText>
      </View>
      <AppText variant="bodyStrong">{formatRupees(receipt.total)}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  text: {
    flex: 1,
  },
});
