import { Package, Plus, ShoppingCart } from 'lucide-react-native';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Card, EmptyState, LoadingView } from '@/components';
import { colors, spacing } from '@/theme';

import { useMaterialReceipts, useMaterialUsage } from '../hooks/useMaterials';
import { stockLeft } from '../utils/stock';
import { ReceiptRow } from './ReceiptRow';
import { StockTile } from './StockTile';

export interface SiteMaterialsTabProps {
  siteId: string;
  onAddReceipt: () => void;
  /** Opens the quote request for buying more material. */
  onOrder: () => void;
}

/** Materials tab of a site (design screen 28): stock left and what was received. */
export function SiteMaterialsTab({
  siteId,
  onAddReceipt,
  onOrder,
}: SiteMaterialsTabProps) {
  const { t } = useTranslation();
  const receipts = useMaterialReceipts(siteId);
  const usage = useMaterialUsage(siteId);

  const stock = useMemo(
    () => stockLeft(receipts.data ?? [], usage.data ?? []),
    [receipts.data, usage.data],
  );

  if (receipts.isPending || usage.isPending) {
    return <LoadingView />;
  }

  if (!receipts.data?.length) {
    return (
      <EmptyState
        icon={Package}
        title={t('materials.emptyTitle')}
        body={t('materials.emptyBody')}
        actionLabel={t('materials.addReceived')}
        onAction={onAddReceipt}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <AppText variant="subheading" accessibilityRole="header">
        {t('materials.stockLeft')}
      </AppText>
      <View style={styles.tiles}>
        {stock.map(item => (
          <StockTile key={`${item.material}-${item.unit}`} stock={item} />
        ))}
      </View>

      <View style={styles.buttons}>
        <Button
          title={t('materials.getQuotes')}
          onPress={onOrder}
          variant="outline"
          icon={ShoppingCart}
          style={styles.flex}
        />
        <Button
          title={t('materials.addReceived')}
          onPress={onAddReceipt}
          icon={Plus}
          style={styles.flex}
        />
      </View>

      <AppText variant="subheading" accessibilityRole="header">
        {t('materials.received')}
      </AppText>
      <Card style={styles.list}>
        {receipts.data.map((receipt, index) => (
          <View key={receipt.id} style={index > 0 ? styles.divider : undefined}>
            <ReceiptRow receipt={receipt} />
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.huge,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  list: {
    paddingVertical: spacing.xs,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
