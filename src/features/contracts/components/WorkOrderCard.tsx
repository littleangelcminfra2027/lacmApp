import { StyleSheet, View } from 'react-native';

import { AppText, Card } from '@/components';
import { spacing } from '@/theme';
import { formatRupeesCompact } from '@/utils/format';

import type { WorkOrder } from '../api/types';

import { WorkOrderStatusBadge } from './WorkOrderStatusBadge';

export interface WorkOrderCardProps {
  workOrder: WorkOrder;
  onPress: () => void;
}

/** A work order in the Contracts list (design 48). */
export function WorkOrderCard({ workOrder, onPress }: WorkOrderCardProps) {
  const heading = `${workOrder.title} · ${workOrder.vendor.name}`;
  const value = formatRupeesCompact(workOrder.valueRupees);

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${workOrder.code}, ${heading}, ${workOrder.projectName}, ${value}`}
      style={styles.card}
    >
      <View style={styles.row}>
        <AppText variant="caption" color="textSecondary">
          {workOrder.code}
        </AppText>
        <WorkOrderStatusBadge status={workOrder.status} />
      </View>
      <AppText variant="bodyStrong">{heading}</AppText>
      <View style={styles.row}>
        <AppText
          variant="caption"
          color="textSecondary"
          style={styles.flex}
          numberOfLines={1}
        >
          {workOrder.projectName}
        </AppText>
        <AppText variant="bodyStrong">{value}</AppText>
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
