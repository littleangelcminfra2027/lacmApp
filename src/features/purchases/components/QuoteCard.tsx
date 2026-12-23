import { Check, Phone, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Avatar, Badge, Button, Card, Rating } from '@/components';
import { colors, spacing } from '@/theme';
import { formatDistanceKm, formatRupees } from '@/utils/format';

import type { SupplierQuote } from '../api/types';

export interface QuoteCardProps {
  quote: SupplierQuote;
  /** The item the customer asked for, shown when the shop named no brand. */
  item: string;
  bestPrice: boolean;
  /** Set once any quote on the request was accepted. */
  ordered: 'this' | 'other' | null;
  accepting: boolean;
  onAccept: () => void;
  onCall: () => void;
}

/** One shop's quote with Call and Accept (design screen 21). */
export function QuoteCard({
  quote,
  item,
  bestPrice,
  ordered,
  accepting,
  onAccept,
  onCall,
}: QuoteCardProps) {
  const { t } = useTranslation();
  const offer = [
    quote.brand ?? item,
    quote.unloadingCharge > 0
      ? t('purchases.unloadingExtra', { amount: formatRupees(quote.unloadingCharge) })
      : t('purchases.freeUnloading'),
  ].join(' · ');

  return (
    <Card style={styles.card} selected={bestPrice && ordered === null}>
      <View style={styles.top}>
        <Avatar name={quote.supplierName} size={40} />
        <View style={styles.text}>
          <AppText variant="bodyStrong" numberOfLines={2}>
            {quote.supplierName}
          </AppText>
          {bestPrice ? <Badge label={t('purchases.bestPrice')} tone="success" /> : null}
          <AppText variant="caption" color="textSecondary">
            {offer}
          </AppText>
          <View style={styles.meta}>
            <Rating value={quote.rating} />
            <AppText variant="caption" color="textSecondary">
              {formatDistanceKm(quote.distanceKm)}
            </AppText>
            {quote.verified ? (
              <ShieldCheck
                size={14}
                color={colors.success}
                accessibilityLabel={t('common.verified')}
              />
            ) : null}
          </View>
        </View>
        <AppText variant="subheading" color="primary">
          {formatRupees(quote.total)}
        </AppText>
      </View>
      <View style={styles.actions}>
        <Button
          title={t('common.call')}
          onPress={onCall}
          variant="outline"
          size="md"
          icon={Phone}
          style={styles.flex}
        />
        {ordered === 'this' ? (
          <View style={[styles.flex, styles.ordered]}>
            <Badge label={t('purchases.ordered')} tone="success" icon={Check} />
          </View>
        ) : (
          <Button
            title={t('purchases.acceptQuote')}
            onPress={onAccept}
            size="md"
            loading={accepting}
            disabled={ordered !== null}
            style={styles.flex}
          />
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  top: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  ordered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  flex: {
    flex: 1,
  },
});
