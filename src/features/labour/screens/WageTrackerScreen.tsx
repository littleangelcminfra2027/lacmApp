import { CalendarDays, Plus, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  IconTile,
  LoadingView,
  PeriodNavigator,
  Screen,
  StatTile,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, radius, spacing } from '@/theme';
import { formatShortDate, toIsoDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import { useAdvances, useAttendance, useSiteWorkers } from '../hooks/useLabour';
import {
  addDays,
  paydayOf,
  weekRange,
  weekStartOf,
  weeklyWages,
  type WeeklyWages,
} from '../utils/wages';

type Props = RootStackScreenProps<'WageTracker'>;

function formatDays(days: number): string {
  return Number.isInteger(days) ? String(days) : days.toFixed(1);
}

function WagesTable({ wages }: { wages: WeeklyWages }) {
  const { t } = useTranslation();
  return (
    <Card style={styles.table}>
      <View style={styles.tableRow}>
        <AppText variant="label" style={styles.nameCell}>
          {t('labour.table.worker')}
        </AppText>
        <AppText variant="label" style={styles.numberCell}>
          {t('labour.table.days')}
        </AppText>
        <AppText variant="label" style={styles.numberCell}>
          {t('labour.table.rate')}
        </AppText>
        <AppText variant="label" style={styles.numberCell}>
          {t('labour.table.advance')}
        </AppText>
        <AppText variant="label" style={styles.numberCell}>
          {t('labour.table.due')}
        </AppText>
      </View>
      {wages.rows.map(row => (
        <View key={row.worker.id} style={[styles.tableRow, styles.divider]} accessible>
          <View style={styles.nameCell}>
            <AppText variant="label">{row.worker.name}</AppText>
            <AppText variant="tiny" color="textMuted">
              {t(`skills.${row.worker.skill}`)}
            </AppText>
          </View>
          <AppText variant="caption" style={styles.numberCell}>
            {formatDays(row.daysWorked)}
          </AppText>
          <AppText variant="caption" style={styles.numberCell}>
            {formatRupees(row.worker.dailyRate)}
          </AppText>
          <AppText variant="caption" style={styles.numberCell}>
            {formatRupees(row.advance)}
          </AppText>
          <AppText
            variant="label"
            color={row.due < 0 ? 'danger' : 'primary'}
            style={styles.numberCell}
          >
            {formatRupees(row.due)}
          </AppText>
        </View>
      ))}
      <View style={[styles.tableRow, styles.divider]}>
        <AppText variant="label" style={styles.nameCell}>
          {t('labour.table.total')}
        </AppText>
        <AppText variant="label" style={styles.numberCell}>
          {formatDays(wages.totalDays)}
        </AppText>
        <View style={styles.numberCell} />
        <AppText variant="label" style={styles.numberCell}>
          {formatRupees(wages.totalAdvance)}
        </AppText>
        <AppText variant="label" color="primary" style={styles.numberCell}>
          {formatRupees(wages.totalDue)}
        </AppText>
      </View>
    </Card>
  );
}

/** "Wage tracker" (design screen 27): one week's wages, advances and balance per worker. */
export function WageTrackerScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { siteId, siteName } = route.params;
  const thisWeek = weekStartOf(toIsoDate(new Date()));
  const [weekStart, setWeekStart] = useState(thisWeek);
  const { from, to } = weekRange(weekStart);

  const workers = useSiteWorkers(siteId);
  const attendance = useAttendance(siteId, from, to);
  const advances = useAdvances(siteId, from, to);

  const weekLabel = t('labour.weekLabel', {
    from: formatShortDate(from, i18n.language),
    to: formatShortDate(to, i18n.language),
  });
  const payday = formatShortDate(paydayOf(weekStart), i18n.language);

  const loaded = workers.data && attendance.data && advances.data;
  const wages = loaded ? weeklyWages(workers.data, attendance.data, advances.data) : null;

  const share = () => {
    if (!wages) {
      return;
    }
    const lines = [
      t('labour.shareTitle', { site: siteName, week: weekLabel }),
      ...wages.rows.map(row =>
        t('labour.shareLine', {
          name: row.worker.name,
          days: formatDays(row.daysWorked),
          due: formatRupees(row.due),
        }),
      ),
      t('labour.shareTotal', { due: formatRupees(wages.totalDue), payday }),
    ];
    Share.share({ message: lines.join('\n') }).catch(error =>
      console.warn('Could not open the share sheet', error),
    );
  };

  return (
    <Screen
      edges={['bottom']}
      header={
        <AppHeader
          title={t('labour.wageTracker')}
          subtitle={siteName}
          onBack={navigation.goBack}
        />
      }
    >
      {!wages ? (
        <LoadingView />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <PeriodNavigator
            label={weekLabel}
            onPrevious={() => setWeekStart(current => addDays(current, -7))}
            onNext={() => setWeekStart(current => addDays(current, 7))}
            nextDisabled={weekStart >= thisWeek}
          />

          <View style={styles.tiles}>
            <StatTile
              label={t('labour.wagesEarned')}
              value={formatRupees(wages.totalEarned)}
            />
            <StatTile
              label={t('labour.advancePaid')}
              value={formatRupees(wages.totalAdvance)}
            />
          </View>
          <Card style={styles.balance}>
            <AppText variant="label" color="textOnPrimary">
              {t('labour.balanceDue')}
            </AppText>
            <AppText variant="title" color="textOnPrimary">
              {formatRupees(wages.totalDue)}
            </AppText>
          </Card>

          <AppText variant="subheading" accessibilityRole="header">
            {t('labour.perWorker')}
          </AppText>
          <WagesTable wages={wages} />

          <AppText variant="subheading" accessibilityRole="header">
            {t('labour.weeklyPayout')}
          </AppText>
          <Card style={styles.payout}>
            <View style={styles.paydayRow}>
              <IconTile icon={CalendarDays} tone="accent" />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">
                  {t('labour.payday', { date: payday })}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {t('labour.workersToPay', { count: wages.rows.length })}
                </AppText>
              </View>
            </View>
            <View style={styles.buttons}>
              <Button
                title={t('labour.addAdvance')}
                onPress={() => navigation.navigate('AddAdvance', { siteId, siteName })}
                variant="secondary"
                size="md"
                icon={Plus}
                style={styles.flex}
              />
              <Button
                title={t('labour.share')}
                onPress={share}
                size="md"
                icon={Share2}
                style={styles.flex}
              />
            </View>
          </Card>
        </ScrollView>
      )}
    </Screen>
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
  balance: {
    gap: spacing.xs,
    backgroundColor: colors.primary,
  },
  table: {
    paddingVertical: spacing.xs,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  nameCell: {
    flex: 2.2,
  },
  numberCell: {
    flex: 1,
    textAlign: 'right',
  },
  payout: {
    gap: spacing.md,
  },
  paydayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xs,
    borderRadius: radius.md,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
