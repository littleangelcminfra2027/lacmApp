import { ChevronRight } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText, Avatar, Rating } from '@/components';
import { colors, spacing } from '@/theme';
import { formatDistanceKm } from '@/utils/format';

import type { SupplierSummary } from '../api/types';

export function SupplierRow({ supplier }: { supplier: SupplierSummary }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={supplier.name}>
      <Avatar name={supplier.name} size={40} />
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {supplier.name}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {supplier.products.join(' · ')} · {formatDistanceKm(supplier.distanceKm)}
        </AppText>
      </View>
      <Rating value={supplier.rating} />
      <ChevronRight size={18} color={colors.textMuted} />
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
  body: {
    flex: 1,
  },
});
