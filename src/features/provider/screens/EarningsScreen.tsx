import { Wallet } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Card,
  EmptyState,
  LoadingView,
  PeriodNavigator,
  Screen,
  StatTile,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { parseIsoDate, shiftMonth, toIsoDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import { PaidRow, PendingPaymentRow } from '../components/PaymentRows';
import { WeekBars } from '../components/WeekBars';
import { useEarnings, useRemindPayment } from '../hooks/useProvider';
import { monthEarnings } from '../utils/earnings';

type Props = RootStackScreenProps<'Earnings'>;

/** "Earnings" for a worker, machine owner or supplier (design screen 34). */
export function EarningsScreen({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const today = toIsoDate(new Date());
  const thisMonth = shiftMonth(today, 0);
  const [month, setMonth] = useState(thisMonth);
  const earnings = useEarnings();
  const remind = useRemindPayment();

  const monthDate = parseIsoDate(month);
  const monthLabel = monthDate.toLocaleDateString(i18n.language, {
    month: 'long',
    year: 'numeric',
  });
  const monthShort = monthDate.toLocaleDateString(i18n.language, { month: 'short' });

  const renderBody = () => {
    if (earnings.isPending) {
      return <LoadingView />;
    }
    if (earnings.isError) {
      return (
        <EmptyState
          icon={Wallet}
          title={t('provider.earningsFailed')}
          actionLabel={t('common.retry')}
          onAction={() => {
            void earnings.refetch();
          }}
        />
      );
    }
    const summary = monthEarnings(earnings.data, month);
    const todayDay = Number(today.slice(8, 10));
    const currentIndex =
      month === thisMonth
        ? summary.weeks.findIndex(
            week => todayDay >= week.firstDay && todayDay <= week.lastDay,
          )
        : -1;
    const remindingId = remind.isPending ? remind.variables : null;

    return (
      <>
        <Card style={styles.monthCard}>
          <PeriodNavigator
            label={monthLabel}
            onPrevious={() => setMonth(current => shiftMonth(current, -1))}
            onNext={() => setMonth(current => shiftMonth(current, 1))}
            nextDisabled={month === thisMonth}
          />
          <AppText variant="display" color="primary">
            {formatRupees(summary.total)}
          </AppText>
          <WeekBars
            weeks={summary.weeks}
            monthShort={monthShort}
            currentIndex={currentIndex}
          />
        </Card>

        <View style={styles.tiles}>
          <StatTile
            label={t('provider.jobsCompletedTitle')}
            value={String(summary.completedCount)}
          />
          <StatTile
            label={t('provider.paymentPendingTitle')}
            value={formatRupees(summary.pendingTotal)}
          />
        </View>

        <View style={styles.section}>
          <AppText variant="subheading" accessibilityRole="header">
            {t('provider.pendingPayments')}
          </AppText>
          {summary.pending.length === 0 ? (
            <AppText color="textSecondary">{t('provider.nothingPending')}</AppText>
          ) : (
            <Card style={styles.list}>
              {summary.pending.map((earning, index) => (
                <View key={earning.id} style={index > 0 ? styles.divider : null}>
                  <PendingPaymentRow
                    earning={earning}
                    busy={remindingId === earning.id}
                    onRemind={() => remind.mutate(earning.id)}
                  />
                </View>
              ))}
            </Card>
          )}
          {remind.isError ? (
            <AppText variant="caption" color="danger">
              {t('provider.remindFailed')}
            </AppText>
          ) : null}
        </View>

        <View style={styles.section}>
          <AppText variant="subheading" accessibilityRole="header">
            {t('provider.recentlyPaid')}
          </AppText>
          {summary.recentlyPaid.length === 0 ? (
            <AppText color="textSecondary">{t('provider.nothingPaid')}</AppText>
          ) : (
            <Card style={styles.list}>
              {summary.recentlyPaid.map((earning, index) => (
                <View key={earning.id} style={index > 0 ? styles.divider : null}>
                  <PaidRow earning={earning} />
                </View>
              ))}
            </Card>
          )}
        </View>
      </>
    );
  };

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={<AppHeader title={t('provider.earnings')} onBack={navigation.goBack} />}
      contentStyle={styles.content}
    >
      {renderBody()}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  monthCard: {
    gap: spacing.sm,
  },
  tiles: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  section: {
    gap: spacing.sm,
  },
  list: {
    paddingVertical: spacing.xs,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
