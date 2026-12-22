import { Truck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Badge, IconTile } from '@/components';
import { spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';
import { formatHour, formatRupees } from '@/utils/format';

import type { MachineBooking } from '../api/types';

const STATUS_TONES = {
  requested: 'accent',
  confirmed: 'success',
  completed: 'neutral',
  cancelled: 'neutral',
} as const;

/** One booking in a site's "Upcoming" list (design screen 29). */
export function BookingRow({ booking }: { booking: MachineBooking }) {
  const { t, i18n } = useTranslation();

  return (
    <View style={styles.row} accessible>
      <IconTile icon={Truck} size={40} />
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {t('rentals.bookingTitle', {
            machine: booking.machineTitle,
            owner: booking.ownerName,
          })}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {t('rentals.bookingMeta', {
            date: formatShortDate(booking.date, i18n.language),
            time: formatHour(booking.startHour, i18n.language),
            amount: formatRupees(booking.estimate),
          })}
        </AppText>
      </View>
      <Badge
        label={t(`rentals.status.${booking.status}`)}
        tone={STATUS_TONES[booking.status]}
      />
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
  text: {
    flex: 1,
  },
});
