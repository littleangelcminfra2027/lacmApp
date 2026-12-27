import { Inbox } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  AppText,
  EmptyState,
  LoadingView,
  Screen,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSessionStore } from '@/store/sessionStore';
import { colors, radius, spacing } from '@/theme';
import { callPhone } from '@/utils/contact';
import { toIsoDate } from '@/utils/date';

import type { ProviderRequest } from '../api/types';
import { EarningsSummaryCard } from '../components/EarningsSummaryCard';
import { RequestCard } from '../components/RequestCard';
import { RequestFilterChips } from '../components/RequestFilterChips';
import {
  KINDS_IN_FILTER,
  REQUEST_FILTERS,
  type RequestFilter,
} from '../constants/provider';
import { useEarnings, useRequests, useRespondToRequest } from '../hooks/useProvider';
import { useAvailabilityStore } from '../store/availabilityStore';
import { monthEarnings } from '../utils/earnings';

type Props = RootStackScreenProps<'Requests'>;

function AvailabilitySwitch() {
  const { t } = useTranslation();
  const userId = useSessionStore(state => state.user?.id ?? '');
  const isAvailable = useAvailabilityStore(state => state.byUser[userId] ?? true);
  const setAvailable = useAvailabilityStore(state => state.setAvailable);
  return (
    <View style={styles.availability}>
      <AppText variant="label" color={isAvailable ? 'success' : 'textSecondary'}>
        {isAvailable ? t('provider.available') : t('provider.busy')}
      </AppText>
      <Switch
        value={isAvailable}
        onValueChange={value => setAvailable(userId, value)}
        trackColor={{ true: colors.primaryLight, false: colors.borderStrong }}
        thumbColor={colors.surface}
        accessibilityLabel={t('provider.availableHint')}
      />
    </View>
  );
}

/** Requests waiting for an answer; declined ones leave the inbox. */
function openRequests(requests: readonly ProviderRequest[]): ProviderRequest[] {
  return requests.filter(request => request.status !== 'declined');
}

/** "Requests" inbox for workers, machine owners and suppliers (design screen 32). */
export function RequestsInboxScreen({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const [filter, setFilter] = useState<RequestFilter>('all');
  const requests = useRequests();
  const earnings = useEarnings();
  const respond = useRespondToRequest();

  const open = useMemo(() => openRequests(requests.data ?? []), [requests.data]);
  const counts = useMemo(
    () =>
      Object.fromEntries(
        REQUEST_FILTERS.map(item => [
          item,
          open.filter(request => KINDS_IN_FILTER[item].includes(request.kind)).length,
        ]),
      ) as Record<RequestFilter, number>,
    [open],
  );
  const shown = open.filter(request => KINDS_IN_FILTER[filter].includes(request.kind));

  const today = toIsoDate(new Date());
  const summary = earnings.data ? monthEarnings(earnings.data, today) : null;
  const monthLabel = new Date().toLocaleDateString(i18n.language, { month: 'long' });
  const answeringId = respond.isPending ? respond.variables.requestId : null;

  const answer = (requestId: string, choice: 'accepted' | 'declined') =>
    respond.mutate(
      { requestId, answer: choice },
      {
        onSuccess: () => {
          if (choice === 'accepted') {
            navigation.navigate('RequestAccepted', { requestId });
          }
        },
      },
    );

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('provider.inboxTitle')}
          onBack={navigation.goBack}
          right={<AvailabilitySwitch />}
        />
      }
      contentStyle={styles.content}
    >
      {summary ? (
        <EarningsSummaryCard
          summary={summary}
          monthLabel={monthLabel}
          onOpenEarnings={() => navigation.navigate('Earnings')}
        />
      ) : null}

      <RequestFilterChips value={filter} counts={counts} onChange={setFilter} />

      {respond.isError ? (
        <AppText variant="caption" color="danger">
          {t('provider.answerFailed')}
        </AppText>
      ) : null}

      {requests.isPending ? (
        <LoadingView />
      ) : requests.isError ? (
        <EmptyState
          icon={Inbox}
          title={t('provider.loadFailed')}
          actionLabel={t('common.retry')}
          onAction={() => {
            void requests.refetch();
          }}
        />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={t('provider.noRequests')}
          body={t('provider.noRequestsHint')}
        />
      ) : (
        shown.map((request, index) => (
          <AnimatedListItem key={request.id} index={index} animateRemoval>
            <RequestCard
              request={request}
              busy={answeringId === request.id}
              onAccept={() => answer(request.id, 'accepted')}
              onDecline={() => answer(request.id, 'declined')}
              onSendQuote={() =>
                navigation.navigate('SendQuote', { requestId: request.id })
              }
              onCall={() => callPhone(request.customerPhone)}
            />
          </AnimatedListItem>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  availability: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingLeft: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
});
