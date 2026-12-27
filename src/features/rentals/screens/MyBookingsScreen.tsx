import { Truck } from 'lucide-react-native';
import { useMemo } from 'react';
import { RefreshControl, SectionList, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, EmptyState, Screen, SkeletonList } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { callPhone } from '@/utils/contact';
import { toIsoDate } from '@/utils/date';

import type { MachineBooking } from '../api/types';
import { BookingCard } from '../components/BookingCard';
import { useMyBookings } from '../hooks/useRentals';
import { isUpcoming } from '../utils/upcoming';

type Props = RootStackScreenProps<'MyBookings'>;

/** Every machine the customer booked, from a site or from Home: what's next, then earlier ones. */
export function MyBookingsScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const bookings = useMyBookings();
  const today = toIsoDate(new Date());

  const sections = useMemo(() => {
    const all = bookings.data ?? [];
    return [
      {
        key: 'upcoming',
        title: t('rentals.upcoming'),
        data: all.filter(booking => isUpcoming(booking, today)),
      },
      {
        key: 'earlier',
        title: t('rentals.earlier'),
        // The list comes soonest first; for past bookings the latest matters most.
        data: all.filter(booking => !isUpcoming(booking, today)).reverse(),
      },
    ].filter(section => section.data.length > 0);
  }, [bookings.data, t, today]);

  const refresh = () => {
    void bookings.refetch();
  };

  const openChat = (booking: MachineBooking) =>
    navigation.navigate('Chat', {
      peer: {
        id: booking.ownerId,
        name: booking.ownerName,
        phone: booking.ownerPhone,
        verified: false,
      },
    });

  return (
    <Screen
      edges={['bottom']}
      header={<AppHeader title={t('rentals.myTitle')} onBack={navigation.goBack} />}
    >
      {bookings.isPending ? (
        <SkeletonList />
      ) : bookings.isError ? (
        <EmptyState
          icon={Truck}
          title={t('errors.generic')}
          actionLabel={t('common.retry')}
          onAction={refresh}
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={booking => booking.id}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={sections.length > 0 ? styles.list : styles.empty}
          refreshControl={
            <RefreshControl
              refreshing={bookings.isRefetching}
              onRefresh={refresh}
              tintColor={colors.primary}
            />
          }
          renderSectionHeader={({ section }) => (
            <AppText variant="subheading" accessibilityRole="header">
              {section.title}
            </AppText>
          )}
          renderItem={({ item }) => (
            <BookingCard
              booking={item}
              onCall={() => callPhone(item.ownerPhone)}
              onChat={() => openChat(item)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={Truck}
              title={t('rentals.myEmpty')}
              body={t('rentals.myEmptyBody')}
              actionLabel={t('rentals.bookMachine')}
              onAction={() => navigation.navigate('MachineList')}
            />
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  empty: {
    flexGrow: 1,
  },
});
