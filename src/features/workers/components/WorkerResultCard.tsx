import { MapPin, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Avatar, Badge, Card, Rating } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { formatDistanceKm, formatRupees } from '@/utils/format';

import type { Worker } from '../api/types';
import { ContactButtons } from './ContactButtons';

export interface WorkerResultCardProps {
  worker: Worker;
  onPress: (worker: Worker) => void;
}

/** One worker in the search results list (design screen 15). */
export function WorkerResultCard({ worker, onPress }: WorkerResultCardProps) {
  const { t } = useTranslation();

  return (
    <Card
      onPress={() => onPress(worker)}
      accessibilityLabel={worker.name}
      style={styles.card}
    >
      <View style={styles.row}>
        <Avatar name={worker.name} size={52} />
        <View style={styles.body}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {worker.name}
          </AppText>
          {worker.verified ? (
            <Badge label={t('common.verified')} tone="success" icon={ShieldCheck} />
          ) : null}
          <View style={styles.tags}>
            {worker.skills.slice(0, 3).map(skill => (
              <Badge key={skill} label={skill} />
            ))}
          </View>
          <View style={styles.meta}>
            <Rating value={worker.rating} reviewCount={worker.reviewCount} />
            <View style={styles.distance}>
              <MapPin size={12} color={colors.textMuted} />
              <AppText variant="caption" color="textSecondary">
                {formatDistanceKm(worker.distanceKm)}
              </AppText>
            </View>
          </View>
        </View>
        <View style={styles.price}>
          <AppText variant="subheading" color="primary">
            {formatRupees(worker.dailyRate)}
          </AppText>
          <AppText variant="tiny" color="textMuted">
            {t('workers.perDay')}
          </AppText>
        </View>
      </View>
      {worker.availableToday ? (
        <View style={styles.available}>
          <View style={styles.dot} />
          <AppText variant="tiny" color="success">
            {t('home.availableToday')}
          </AppText>
        </View>
      ) : null}
      <ContactButtons phone={worker.phone} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  body: {
    flex: 1,
    gap: spacing.xs,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  distance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  price: {
    alignItems: 'flex-end',
  },
  available: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
  },
});
