import type { ParseKeys } from 'i18next';
import { Truck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Card } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { formatDistanceKm, formatRupees } from '@/utils/format';

import type { MachineSummary, RateUnit } from '../api/types';

const RATE_UNIT_KEYS: Record<RateUnit, ParseKeys> = {
  hour: 'common.perHour',
  day: 'common.perDay',
  trip: 'common.perTrip',
};

export function MachineCard({
  machine,
  onPress,
}: {
  machine: MachineSummary;
  onPress?: (machine: MachineSummary) => void;
}) {
  const { t } = useTranslation();
  const availability = machine.availableToday
    ? t('home.availableToday')
    : t('home.availableTomorrow');

  return (
    <Card
      style={styles.card}
      accessibilityLabel={machine.title}
      onPress={onPress ? () => onPress(machine) : undefined}
    >
      <View style={styles.thumb}>
        <Truck size={24} color={colors.accentDark} />
      </View>
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {machine.title}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {machine.ownerName} · {machine.area}
        </AppText>
        <View style={styles.bottom}>
          <AppText variant="bodyStrong" color="primary">
            {formatRupees(machine.rate)}
            <AppText variant="caption" color="textSecondary">
              {t(RATE_UNIT_KEYS[machine.rateUnit])}
            </AppText>
          </AppText>
          <AppText
            variant="tiny"
            color={machine.availableToday ? 'success' : 'textSecondary'}
          >
            {availability} · {formatDistanceKm(machine.distanceKm)}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  body: {
    flex: 1,
    gap: spacing.xxs,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});
