import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, shadows, spacing } from '@/theme';

import type { MaterialStock } from '../api/types';
import { formatQuantity } from '../utils/stock';

/** One material's stock on site; red when it is running low. */
export function StockTile({ stock }: { stock: MaterialStock }) {
  const { t, i18n } = useTranslation();

  return (
    <View style={[styles.tile, stock.low && styles.low]} accessible>
      <AppText variant="caption" color="textSecondary">
        {t(`materials.types.${stock.material}`)}
      </AppText>
      <View style={styles.amount}>
        <AppText variant="heading" color={stock.low ? 'danger' : 'textPrimary'}>
          {formatQuantity(stock.left, i18n.language)}
        </AppText>
        <AppText variant="label" color="textSecondary">
          {t(`materials.units.${stock.unit}`)}
        </AppText>
      </View>
      <AppText variant="tiny" color={stock.low ? 'danger' : 'textMuted'}>
        {stock.low ? t('materials.lowStock') : t('materials.leftOnSite')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    // Two tiles a row with one gap between them.
    flexBasis: '47%',
    flexGrow: 1,
    gap: spacing.xxs,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.transparent,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  low: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  amount: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
});
