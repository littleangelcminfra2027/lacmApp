import { Inbox } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, DoneView, EmptyState, LoadingView, Screen } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { formatShortDate } from '@/utils/date';
import { formatHour, formatRupees } from '@/utils/format';

import type { ProviderRequest } from '../api/types';
import { useRequest } from '../hooks/useProvider';
import { customerPeer, firstName } from '../utils/peers';

type Props = RootStackScreenProps<'RequestAccepted'>;

/** "Job accepted" after the provider takes a job, hire or booking (design 72). */
export function RequestAcceptedScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { data: request, isPending } = useRequest(route.params.requestId);

  if (isPending) {
    return <LoadingView />;
  }
  if (!request || request.kind === 'quote') {
    return (
      <Screen edges={['bottom']} header={<AppHeader onBack={navigation.goBack} />}>
        <EmptyState icon={Inbox} title={t('provider.requestNotFound')} />
      </Screen>
    );
  }

  const startsOn = (date: string, hour?: number) =>
    hour === undefined
      ? formatShortDate(date, i18n.language)
      : `${formatShortDate(date, i18n.language)}, ${formatHour(hour, i18n.language)}`;

  const termsOf = (accepted: Exclude<ProviderRequest, { kind: 'quote' }>) => {
    switch (accepted.kind) {
      case 'job':
        return [
          { label: t('provider.sentWork'), value: accepted.title },
          { label: t('provider.sentSite'), value: accepted.area },
          { label: t('provider.sentStarts'), value: startsOn(accepted.startDate) },
          {
            label: t('provider.sentRate'),
            value: t('provider.ratePerDay', { rate: formatRupees(accepted.dailyRate) }),
          },
        ];
      case 'hire':
        return [
          { label: t('provider.sentWork'), value: accepted.title },
          { label: t('provider.sentSite'), value: accepted.area },
          {
            label: t('provider.sentStarts'),
            value: startsOn(accepted.startDate, accepted.startHour),
          },
          {
            label: t('provider.sentFor'),
            value: t('provider.duration.day', { count: accepted.days }),
          },
        ];
      case 'booking':
        return [
          { label: t('provider.sentMachine'), value: accepted.machineTitle },
          { label: t('provider.sentSite'), value: accepted.area },
          {
            label: t('provider.sentStarts'),
            value: startsOn(accepted.startDate, accepted.startHour),
          },
          { label: t('provider.sentEstimate'), value: formatRupees(accepted.estimate) },
        ];
    }
  };

  return (
    <DoneView
      title={t(
        request.kind === 'booking'
          ? 'provider.bookingAcceptedTitle'
          : 'provider.jobAcceptedTitle',
      )}
      body={t('provider.acceptedBody', { name: request.customerName })}
      details={termsOf(request)}
      primaryAction={{
        title: t('provider.chatWith', { name: firstName(request.customerName) }),
        onPress: () => navigation.replace('Chat', { peer: customerPeer(request) }),
      }}
      secondaryAction={{
        title: t('provider.backToRequests'),
        onPress: navigation.goBack,
      }}
    />
  );
}
