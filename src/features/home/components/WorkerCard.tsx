import { ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Avatar, Card, Rating } from '@/components';
import { colors, spacing } from '@/theme';
import { formatDistanceKm, formatRupees } from '@/utils/format';

import type { WorkerSummary } from '../api/types';

export interface WorkerCardProps {
  worker: WorkerSummary;
  onPress: (worker: WorkerSummary) => void;
}

export function WorkerCard({ worker, onPress }: WorkerCardProps) {
  const { t } = useTranslation();
  return (
    <Card
      style={styles.card}
      accessibilityLabel={worker.name}
      onPress={() => onPress(worker)}
    >
      <View style={styles.top}>
        <Avatar name={worker.name} />
        {worker.verified ? <ShieldCheck size={18} color={colors.success} /> : null}
      </View>
      <AppText variant="bodyStrong" numberOfLines={1}>
        {worker.name}
      </AppText>
      <AppText variant="caption" color="textSecondary" numberOfLines={1}>
        {worker.skills.join(' · ')}
      </AppText>
      <View style={styles.meta}>
        <Rating value={worker.rating} />
        <AppText variant="caption" color="textSecondary">
          {formatDistanceKm(worker.distanceKm)}
        </AppText>
      </View>
      <AppText variant="bodyStrong" color="primary">
        {formatRupees(worker.dailyRate)}
        <AppText variant="caption" color="textSecondary">
          {t('common.perDay')}
        </AppText>
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 160,
    padding: spacing.md,
    gap: spacing.xxs,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: spacing.xxs,
  },
});
