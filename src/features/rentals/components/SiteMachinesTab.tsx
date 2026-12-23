import { Plus } from 'lucide-react-native';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Card, LoadingView, StatTile } from '@/components';
import { useExpenses } from '@/features/expenses';
import { colors, spacing } from '@/theme';
import { formatShortDate, monthRange, toIsoDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import { useMyBookings } from '../hooks/useRentals';
import { BookingRow } from './BookingRow';

export interface SiteMachinesTabProps {
  siteId: string;
  onBookMachine: () => void;
}

/** Machines tab of a site (design screen 29): upcoming bookings and this month's machine spend. */
export function SiteMachinesTab({ siteId, onBookMachine }: SiteMachinesTabProps) {
  const { t, i18n } = useTranslation();
  const bookings = useMyBookings();
  const expenses = useExpenses(siteId);
  const today = toIsoDate(new Date());

  const upcoming = useMemo(
    () =>
      (bookings.data ?? []).filter(
        booking =>
          booking.site.id === siteId &&
          booking.date >= today &&
          (booking.status === 'requested' || booking.status === 'confirmed'),
      ),
    [bookings.data, siteId, today],
  );
  const usedThisMonth = useMemo(() => {
    const { from, to } = monthRange(today);
    return (expenses.data ?? [])
      .filter(item => item.type === 'machine' && item.date >= from && item.date <= to)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses.data, today]);

  if (bookings.isPending || expenses.isPending) {
    return <LoadingView />;
  }

  const spend = usedThisMonth.reduce((sum, item) => sum + item.amount, 0);
  const month = new Date().toLocaleDateString(i18n.language, { month: 'short' });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.tiles}>
        <StatTile label={t('rentals.spendIn', { month })} value={formatRupees(spend)} />
        <StatTile label={t('rentals.upcomingCount')} value={String(upcoming.length)} />
      </View>

      <AppText variant="subheading" accessibilityRole="header">
        {t('rentals.upcoming')}
      </AppText>
      {upcoming.length === 0 ? (
        <AppText color="textSecondary">{t('rentals.noUpcoming')}</AppText>
      ) : (
        <Card style={styles.list}>
          {upcoming.map((booking, index) => (
            <View key={booking.id} style={index > 0 ? styles.divider : undefined}>
              <BookingRow booking={booking} />
            </View>
          ))}
        </Card>
      )}

      <AppText variant="subheading" accessibilityRole="header">
        {t('rentals.usedThisMonth')}
      </AppText>
      {usedThisMonth.length === 0 ? (
        <AppText color="textSecondary">{t('rentals.noneUsed')}</AppText>
      ) : (
        <Card style={styles.list}>
          {usedThisMonth.map((item, index) => (
            <View
              key={item.id}
              style={[styles.used, index > 0 && styles.divider]}
              accessible
            >
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{item.paidTo}</AppText>
                <AppText variant="caption" color="textSecondary">
                  {formatShortDate(item.date, i18n.language)}
                </AppText>
              </View>
              <AppText variant="bodyStrong">{formatRupees(item.amount)}</AppText>
            </View>
          ))}
        </Card>
      )}

      <Button
        title={t('rentals.bookMachine')}
        onPress={onBookMachine}
        variant="accent"
        icon={Plus}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.huge,
  },
  tiles: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  list: {
    paddingVertical: spacing.xs,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  used: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  flex: {
    flex: 1,
  },
});
