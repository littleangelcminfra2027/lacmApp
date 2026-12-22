import { ShieldCheck, Truck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Badge, Card, IconTile, Rating } from '@/components';
import { spacing } from '@/theme';
import { formatDistanceKm, formatRupees } from '@/utils/format';

import type { RentalMachine } from '../api/types';
import { headlineRate } from '../utils/estimate';

export interface MachineListCardProps {
  machine: RentalMachine;
  onPress: () => void;
}

/** One machine in "Machines near you". */
export function MachineListCard({ machine, onPress }: MachineListCardProps) {
  const { t } = useTranslation();
  const headline = headlineRate(machine);

  return (
    <Card onPress={onPress} accessibilityLabel={machine.title} style={styles.card}>
      <IconTile icon={Truck} tone="accent" size={52} />
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {machine.title}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {t('rentals.ownerAndArea', { owner: machine.ownerName, area: machine.area })}
        </AppText>
        <View style={styles.meta}>
          <Rating value={machine.rating} reviewCount={machine.reviewCount} />
          <AppText variant="caption" color="textSecondary">
            {formatDistanceKm(machine.distanceKm)}
          </AppText>
          {machine.verified ? (
            <Badge label={t('common.verified')} tone="success" icon={ShieldCheck} />
          ) : null}
        </View>
      </View>
      {headline ? (
        <View style={styles.price}>
          <AppText variant="subheading" color="primary">
            {formatRupees(headline.rate)}
          </AppText>
          <AppText variant="tiny" color="textMuted">
            {t(`rentals.per.${headline.unit}`)}
          </AppText>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  body: {
    flex: 1,
    gap: spacing.xxs,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  price: {
    alignItems: 'flex-end',
  },
});
