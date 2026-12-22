import { useTranslation } from 'react-i18next';

import { DoneView, LoadingView } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { callPhone } from '@/utils/contact';
import { formatShortDate } from '@/utils/date';
import { formatHour, formatRupees } from '@/utils/format';

import { useMyBooking } from '../hooks/useRentals';

type Props = RootStackScreenProps<'BookingSent'>;

/** "Done: booking request sent" (design screen 69). */
export function BookingSentScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { data: booking } = useMyBooking(route.params.bookingId);

  if (!booking) {
    return <LoadingView />;
  }

  return (
    <DoneView
      title={t('rentals.sentTitle')}
      body={t('rentals.sentBody', { owner: booking.ownerName })}
      details={[
        {
          label: t('rentals.sentMachine'),
          value: booking.operatorIncluded
            ? t('rentals.withOperator', { machine: booking.machineTitle })
            : booking.machineTitle,
        },
        {
          label: t('rentals.sentWhen'),
          value: t('rentals.sentWhenValue', {
            date: formatShortDate(booking.date, i18n.language),
            time: formatHour(booking.startHour, i18n.language),
            quantity: booking.quantity,
            unit: t(`rentals.unit.${booking.rateUnit}`),
          }),
        },
        { label: t('rentals.sentSite'), value: booking.site.label },
        { label: t('rentals.sentEstimate'), value: formatRupees(booking.estimate) },
      ]}
      primaryAction={{
        title: t('rentals.callOwner', { owner: booking.ownerName }),
        onPress: () => callPhone(booking.ownerPhone),
      }}
      secondaryAction={{
        title: t('rentals.backHome'),
        onPress: () => navigation.navigate('Main', { screen: 'Home' }),
      }}
    />
  );
}
