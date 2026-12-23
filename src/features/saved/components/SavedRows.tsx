import { Phone, Send, ShieldCheck, Truck } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Avatar, Button, IconTile, Rating } from '@/components';
import { colors, spacing } from '@/theme';
import { formatDistanceKm, formatRupees } from '@/utils/format';

import type { SavedMachine, SavedSupplier, SavedWorker } from '../api/types';
import { SaveButton } from './SaveButton';

const PER_UNIT = {
  hour: 'common.perHour',
  day: 'common.perDay',
  trip: 'common.perTrip',
} as const;

export function SavedWorkerRow({
  worker,
  onOpen,
}: {
  worker: SavedWorker;
  onOpen: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <Pressable onPress={onOpen} accessibilityRole="button" style={styles.main}>
        <Avatar name={worker.name} size={44} />
        <View style={styles.text}>
          <View style={styles.titleRow}>
            <AppText variant="bodyStrong" numberOfLines={1} style={styles.shrink}>
              {worker.name}
            </AppText>
            {worker.verified ? (
              <ShieldCheck
                size={14}
                color={colors.success}
                accessibilityLabel={t('common.verified')}
              />
            ) : null}
          </View>
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {[
              ...worker.skills.slice(0, 2),
              worker.area,
              formatDistanceKm(worker.distanceKm),
            ].join(' · ')}
          </AppText>
          <View style={styles.meta}>
            <Rating value={worker.rating} />
            <AppText variant="label">
              {formatRupees(worker.dailyRate)}
              {t('common.perDay')}
            </AppText>
            {worker.availableToday ? (
              <AppText variant="tiny" color="success">
                {t('home.availableToday')}
              </AppText>
            ) : null}
          </View>
        </View>
      </Pressable>
      <SaveButton kind="workers" item={worker} name={worker.name} />
    </View>
  );
}

export function SavedMachineRow({
  machine,
  onOpen,
}: {
  machine: SavedMachine;
  onOpen: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <Pressable onPress={onOpen} accessibilityRole="button" style={styles.main}>
        <IconTile icon={Truck} tone="accent" size={44} />
        <View style={styles.text}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {machine.title}
          </AppText>
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {[machine.ownerName, machine.area, formatDistanceKm(machine.distanceKm)].join(
              ' · ',
            )}
          </AppText>
          <View style={styles.meta}>
            <Rating value={machine.rating} />
            <AppText variant="label">
              {formatRupees(machine.rate)}
              {t(PER_UNIT[machine.rateUnit])}
            </AppText>
          </View>
          <AppText
            variant="tiny"
            color={machine.availableToday ? 'success' : 'textSecondary'}
          >
            {machine.availableToday
              ? t('home.availableToday')
              : t('rentals.availableTomorrow')}
          </AppText>
        </View>
      </Pressable>
      <SaveButton kind="machines" item={machine} name={machine.title} />
    </View>
  );
}

export function SavedSupplierRow({
  supplier,
  onCall,
  onRequestQuote,
}: {
  supplier: SavedSupplier;
  onCall: () => void;
  onRequestQuote: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.supplier}>
      <View style={styles.row}>
        <View style={styles.main}>
          <Avatar name={supplier.name} size={44} />
          <View style={styles.text}>
            <AppText variant="bodyStrong" numberOfLines={2}>
              {supplier.name}
            </AppText>
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {[...supplier.products, formatDistanceKm(supplier.distanceKm)].join(' · ')}
            </AppText>
            <Rating value={supplier.rating} />
          </View>
        </View>
        <SaveButton kind="suppliers" item={supplier} name={supplier.name} />
      </View>
      <View style={styles.buttons}>
        <Button
          title={t('common.call')}
          onPress={onCall}
          variant="secondary"
          size="md"
          icon={Phone}
          style={styles.flex}
        />
        <Button
          title={t('saved.requestQuote')}
          onPress={onRequestQuote}
          size="md"
          icon={Send}
          style={styles.flex}
        />
      </View>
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
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  shrink: {
    flexShrink: 1,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  supplier: {
    paddingBottom: spacing.md,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
