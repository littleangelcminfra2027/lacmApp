import { CircleCheck } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Avatar, Badge, Button, Rating } from '@/components';
import { spacing } from '@/theme';
import { formatDistanceKm, formatRupees } from '@/utils/format';

import type { JobApplicant } from '../api/types';

export interface ApplicantRowProps {
  applicant: JobApplicant;
  /** Leave out to hide the Hire button, e.g. once the job is full. */
  onHire?: () => void;
  hiring?: boolean;
  onOpenProfile: () => void;
}

/** One worker who applied: name, trade, rating and rate, with a Hire button. */
export function ApplicantRow({
  applicant,
  onHire,
  hiring = false,
  onOpenProfile,
}: ApplicantRowProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onOpenProfile}
        accessibilityRole="button"
        accessibilityLabel={applicant.name}
        style={styles.person}
      >
        <Avatar name={applicant.name} size={44} />
        <View style={styles.details}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {applicant.name}
          </AppText>
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {t('jobs.applicantMeta', {
              skill: t(`skills.${applicant.skill}`, { defaultValue: applicant.skill }),
              years: t('workers.years', { count: applicant.experienceYears }),
              distance: formatDistanceKm(applicant.distanceKm),
            })}
          </AppText>
          <View style={styles.rateRow}>
            <Rating value={applicant.rating} />
            <AppText variant="label" color="primary">
              {`${formatRupees(applicant.dailyRate)}${t('common.perDay')}`}
            </AppText>
          </View>
        </View>
      </Pressable>
      {applicant.hired ? (
        <Badge label={t('jobs.hired')} tone="success" icon={CircleCheck} />
      ) : onHire ? (
        <Button
          title={t('jobs.hire')}
          onPress={onHire}
          variant="accent"
          size="md"
          loading={hiring}
          accessibilityHint={t('jobs.hireHint', { name: applicant.name })}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  person: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  details: {
    flex: 1,
    gap: spacing.xxs,
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
