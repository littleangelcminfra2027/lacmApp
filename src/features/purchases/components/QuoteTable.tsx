import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import type { SupplierQuote } from '../api/types';
import type { QuoteHighlights } from '../utils/compareQuotes';

export interface QuoteTableProps {
  quotes: readonly SupplierQuote[];
  highlights: QuoteHighlights;
  /** e.g. "Per bag". */
  perUnitLabel: string;
}

/** Side-by-side prices at the top of "Compare quotes" (design screen 21). */
export function QuoteTable({ quotes, highlights, perUnitLabel }: QuoteTableProps) {
  const { t, i18n } = useTranslation();

  return (
    <View>
      <View style={styles.row}>
        <AppText variant="label" style={styles.supplier}>
          {t('purchases.supplier')}
        </AppText>
        <AppText variant="label" style={styles.number}>
          {perUnitLabel}
        </AppText>
        <AppText variant="label" style={styles.number}>
          {t('purchases.total')}
        </AppText>
        <AppText variant="label" style={styles.number}>
          {t('purchases.delivery')}
        </AppText>
      </View>
      {quotes.map(quote => {
        const best = quote.id === highlights.bestPriceId;
        const tag = best
          ? t('purchases.bestPrice')
          : quote.id === highlights.fastestId
          ? t('purchases.fastest')
          : null;
        return (
          <View key={quote.id} style={[styles.row, best && styles.best]} accessible>
            <View style={styles.supplier}>
              <AppText variant="bodyStrong" numberOfLines={2}>
                {quote.supplierName}
              </AppText>
              {tag ? (
                <AppText variant="tiny" color="success">
                  {tag}
                </AppText>
              ) : null}
            </View>
            <AppText
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={styles.number}
            >
              {formatRupees(quote.unitPrice)}
            </AppText>
            <AppText
              variant="bodyStrong"
              color={best ? 'success' : 'textPrimary'}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={styles.number}
            >
              {formatRupees(quote.total)}
            </AppText>
            <AppText variant="caption" numberOfLines={2} style={styles.number}>
              {formatShortDate(quote.deliveryDate, i18n.language)}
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
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.sm,
  },
  best: {
    backgroundColor: colors.successSoft,
  },
  supplier: {
    flex: 2,
  },
  number: {
    flex: 1,
    textAlign: 'right',
  },
});
