import { Check, UserPlus, UsersRound, WalletCards } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppText,
  Avatar,
  Button,
  Card,
  EmptyState,
  LoadingView,
  PeriodNavigator,
} from '@/components';
import { colors, spacing } from '@/theme';
import { daysFromToday, formatShortDate, toIsoDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import { ATTENDANCE_MARKS, type AttendanceMark } from '../constants/labour';
import { useAttendance, useSaveAttendance, useSiteWorkers } from '../hooks/useLabour';
import { addDays } from '../utils/wages';
import { AttendanceCounts } from './AttendanceCounts';
import { MarkButtons } from './MarkButtons';

export interface SiteLabourTabProps {
  siteId: string;
  onOpenWageTracker: () => void;
  onAddWorker: () => void;
}

/** Labour tab of a site (design screen 26): mark each worker for a day. */
export function SiteLabourTab({
  siteId,
  onOpenWageTracker,
  onAddWorker,
}: SiteLabourTabProps) {
  const { t, i18n } = useTranslation();
  const [date, setDate] = useState(() => toIsoDate(new Date()));
  const workers = useSiteWorkers(siteId);
  const attendance = useAttendance(siteId, date);
  const save = useSaveAttendance(siteId);

  const savedMarks = useMemo(
    () =>
      Object.fromEntries(
        (attendance.data ?? []).map(entry => [entry.workerId, entry.mark]),
      ) as Record<string, AttendanceMark>,
    [attendance.data],
  );
  const [marks, setMarks] = useState<Record<string, AttendanceMark>>({});
  // Start from what is saved whenever the day or the saved data changes.
  useEffect(() => setMarks(savedMarks), [savedMarks]);

  const changed = Object.entries(marks).some(([id, mark]) => savedMarks[id] !== mark);
  const counts = useMemo(() => {
    const result = Object.fromEntries(ATTENDANCE_MARKS.map(mark => [mark, 0])) as Record<
      AttendanceMark,
      number
    >;
    Object.values(marks).forEach(mark => {
      result[mark] += 1;
    });
    return result;
  }, [marks]);

  const moveDay = (step: number) => {
    // A "Saved" label belongs to the day it was saved on.
    save.reset();
    setDate(current => addDays(current, step));
  };

  const isToday = daysFromToday(date) === 0;
  const dayLabel = isToday
    ? t('labour.today', { date: formatShortDate(date, i18n.language) })
    : formatShortDate(date, i18n.language);

  if (workers.isPending || attendance.isPending) {
    return <LoadingView />;
  }

  if (!workers.data?.length) {
    return (
      <EmptyState
        icon={UsersRound}
        title={t('labour.emptyTitle')}
        body={t('labour.emptyBody')}
        actionLabel={t('labour.addWorker')}
        onAction={onAddWorker}
      />
    );
  }

  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content}>
        <PeriodNavigator
          label={dayLabel}
          onPrevious={() => moveDay(-1)}
          onNext={() => moveDay(1)}
          nextDisabled={isToday}
        />
        <AttendanceCounts counts={counts} />

        <Card style={styles.list}>
          {workers.data.map((worker, index) => (
            <View key={worker.id} style={[styles.worker, index > 0 && styles.divider]}>
              <View style={styles.person}>
                <Avatar name={worker.name} size={40} />
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{worker.name}</AppText>
                  <AppText variant="caption" color="textSecondary">
                    {t('labour.workerMeta', {
                      skill: t(`skills.${worker.skill}`),
                      rate: `${formatRupees(worker.dailyRate)}${t('common.perDay')}`,
                    })}
                  </AppText>
                </View>
              </View>
              <MarkButtons
                value={marks[worker.id]}
                onChange={mark =>
                  setMarks(current => ({ ...current, [worker.id]: mark }))
                }
                accessibilityLabel={worker.name}
              />
            </View>
          ))}
        </Card>

        <Button
          title={t('labour.addWorker')}
          onPress={onAddWorker}
          variant="ghost"
          size="md"
          icon={UserPlus}
        />
      </ScrollView>

      <View style={styles.footer}>
        {save.isError ? (
          <AppText variant="caption" color="danger" align="center">
            {t('labour.saveFailed')}
          </AppText>
        ) : null}
        <View style={styles.buttons}>
          <Button
            title={t('labour.wageTracker')}
            onPress={onOpenWageTracker}
            variant="outline"
            icon={WalletCards}
            style={styles.flex}
          />
          <Button
            title={save.isSuccess && !changed ? t('labour.saved') : t('labour.save')}
            onPress={() => save.mutate({ date, marks })}
            loading={save.isPending}
            disabled={!changed}
            icon={Check}
            style={styles.flex}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  list: {
    paddingVertical: spacing.xs,
  },
  worker: {
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  footer: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
