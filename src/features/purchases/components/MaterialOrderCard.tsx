import { Box } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Badge, Card, IconTile } from '@/components';
import { spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import type { RequestWithQuotes } from '../api/types';

export interface MaterialOrderCardProps {
  item: RequestWithQuotes;
  onPress: () => void;
}

/** One row of "My material orders": what was asked for, and the shop once ordered. */
export function MaterialOrderCard({ item, onPress }: MaterialOrderCardProps) {
  const { t, i18n } = useTranslation();
  const { request, quotes } = item;
  const accepted = quotes.find(quote => quote.id === request.orderedQuoteId);

  return (
    <Card onPress={onPress} style={styles.card}>
      <IconTile icon={Box} tone="accent" size={44} />
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {request.item}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {t('purchases.requestMeta', {
            quantity: request.quantity,
            unit: t(`materials.units.${request.unit}`),
            date: formatShortDate(
              accepted?.deliveryDate ?? request.deliverBy,
              i18n.language,
            ),
          })}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {request.deliverTo.label}
        </AppText>
        {accepted ? (
          <AppText variant="label">
            {t('purchases.orderedFrom', {
              shop: accepted.supplierName,
              amount: formatRupees(accepted.total),
            })}
          </AppText>
        ) : null}
        <Badge
          label={
            accepted
              ? t('purchases.ordered')
              : quotes.length > 0
              ? t('purchases.received', { count: quotes.length })
              : t('purchases.noQuotesYet')
          }
          tone={accepted ? 'success' : 'accent'}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  text: {
    flex: 1,
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
});
