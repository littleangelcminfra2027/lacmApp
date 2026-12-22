import { Zap } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Badge, Card } from '@/components';
import { colors, spacing } from '@/theme';
import { daysFromToday, formatShortDate, toIsoDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import type { Job, JobApplicant } from '../api/types';
import { ApplicantRow } from './ApplicantRow';

/** Applicants shown before "See all". */
const PREVIEW_COUNT = 2;

export interface JobCardProps {
  job: Job;
  onHire: (applicant: JobApplicant) => void;
  /** The worker being hired right now, to show a spinner on their button. */
  hiringWorkerId?: string;
  onOpenWorker: (workerId: string) => void;
}

function usePostedLabel(postedAt: string) {
  const { t, i18n } = useTranslation();
  const postedDay = toIsoDate(new Date(postedAt));
  const days = daysFromToday(postedDay);
  if (days === 0) {
    return t('jobs.postedToday');
  }
  if (days === -1) {
    return t('jobs.postedYesterday');
  }
  return t('jobs.postedOn', { date: formatShortDate(postedDay, i18n.language) });
}

/** A posted job with its applicants (design screen 23). */
export function JobCard({ job, onHire, hiringWorkerId, onOpenWorker }: JobCardProps) {
  const { t, i18n } = useTranslation();
  const [showAll, setShowAll] = useState(false);
  const postedLabel = usePostedLabel(job.postedAt);

  const hiredCount = job.applicants.filter(applicant => applicant.hired).length;
  const canHire = job.status === 'open' && hiredCount < job.workersNeeded;
  const visibleApplicants = showAll
    ? job.applicants
    : job.applicants.slice(0, PREVIEW_COUNT);
  const budget =
    job.payType === 'perDay'
      ? t('jobs.budgetPerDay', { amount: formatRupees(job.budget) })
      : t('jobs.budgetWholeJob', { amount: formatRupees(job.budget) });

  return (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        {job.urgent ? (
          <Badge label={t('jobs.urgent')} tone="accent" icon={Zap} />
        ) : (
          <View />
        )}
        <AppText variant="caption" color="textMuted">
          {postedLabel}
        </AppText>
      </View>

      <AppText variant="subheading" numberOfLines={2}>
        {job.description}
      </AppText>
      <AppText variant="label" color="primary">
        {t('jobs.summary', {
          trade: t(`jobs.trades.${job.trade}`),
          count: job.workersNeeded,
        })}
      </AppText>
      <AppText variant="caption" color="textSecondary">
        {t('jobs.meta', {
          site: job.siteLocation,
          date: formatShortDate(job.startDate, i18n.language),
          budget,
        })}
      </AppText>

      <View style={styles.applicants}>
        {job.applicants.length === 0 ? (
          <AppText variant="caption" color="textSecondary">
            {t('jobs.noApplicants')}
          </AppText>
        ) : (
          <>
            <AppText variant="label">
              {t('jobs.applicants', { count: job.applicants.length })}
            </AppText>
            {visibleApplicants.map((applicant, index) => (
              <View
                key={applicant.workerId}
                style={index > 0 ? styles.divider : undefined}
              >
                <ApplicantRow
                  applicant={applicant}
                  onHire={canHire ? () => onHire(applicant) : undefined}
                  hiring={hiringWorkerId === applicant.workerId}
                  onOpenProfile={() => onOpenWorker(applicant.workerId)}
                />
              </View>
            ))}
            {job.applicants.length > PREVIEW_COUNT ? (
              <Pressable
                onPress={() => setShowAll(current => !current)}
                accessibilityRole="button"
                hitSlop={8}
              >
                <AppText variant="label" color="primary">
                  {showAll
                    ? t('jobs.showLess')
                    : t('jobs.seeAll', { count: job.applicants.length })}
                </AppText>
              </Pressable>
            ) : null}
          </>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  applicants: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.xs,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
