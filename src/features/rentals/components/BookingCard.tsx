import { MapPin, MessageCircle, Phone } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Card } from '@/components';
import { colors, spacing } from '@/theme';

import type { MachineBooking } from '../api/types';
import { BookingRow } from './BookingRow';

export interface BookingCardProps {
  booking: MachineBooking;
  onCall: () => void;
  onChat: () => void;
}

/** One booking in "My bookings", with where it goes and ways to reach the owner. */
export function BookingCard({ booking, onCall, onChat }: BookingCardProps) {
  const { t } = useTranslation();

  return (
    <Card style={styles.card}>
      <BookingRow booking={booking} />
      <View style={styles.site}>
        <MapPin size={16} color={colors.textSecondary} />
        <AppText variant="caption" color="textSecondary" style={styles.flex}>
          {booking.site.label}
        </AppText>
      </View>
      <View style={styles.actions}>
        <Button
          title={t('common.call')}
          accessibilityLabel={`${t('common.call')} ${booking.ownerName}`}
          onPress={onCall}
          variant="outline"
          size="md"
          icon={Phone}
          style={styles.flex}
        />
        <Button
          title={t('rentals.chat')}
          accessibilityLabel={t('rentals.chatWithOwner', { owner: booking.ownerName })}
          onPress={onChat}
          size="md"
          icon={MessageCircle}
          style={styles.flex}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingTop: spacing.xs,
    gap: spacing.sm,
  },
  site: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  flex: {
    flex: 1,
  },
});
