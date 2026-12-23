import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, GradientView } from '@/components';
import { colors, gradients, radius, spacing } from '@/theme';
import { formatRupees } from '@/utils/format';

import type { MonthEarnings } from '../utils/earnings';

export interface EarningsSummaryCardProps {
  summary: MonthEarnings;
  monthLabel: string;
  onOpenEarnings: () => void;
}

/** Green card at the top of the requests inbox (design screen 32). */
export function EarningsSummaryCard({
  summary,
  monthLabel,
  onOpenEarnings,
}: EarningsSummaryCardProps) {
  const { t } = useTranslation();

  return (
    <GradientView colors={gradients.primary} style={styles.card}>
      <View style={styles.top}>
        <AppText variant="label" color="textOnPrimary" style={styles.soft}>
          {t('provider.earnedIn', { month: monthLabel })}
        </AppText>
        <Pressable
          onPress={onOpenEarnings}
          hitSlop={10}
          accessibilityRole="button"
          style={styles.link}
        >
          <AppText variant="label" color="accent">
            {t('provider.earnings')}
          </AppText>
          <ChevronRight size={16} color={colors.accent} />
        </Pressable>
      </View>
      <AppText variant="display" color="textOnPrimary">
        {formatRupees(summary.total)}
      </AppText>
      <View style={styles.tiles}>
        <View style={styles.tile}>
          <AppText variant="heading" color="textOnPrimary">
            {String(summary.completedCount)}
          </AppText>
          <AppText variant="caption" color="textOnPrimary" style={styles.soft}>
            {t('provider.jobsCompleted')}
          </AppText>
        </View>
        <View style={styles.tile}>
          <AppText variant="heading" color="accent">
            {formatRupees(summary.pendingTotal)}
          </AppText>
          <AppText variant="caption" color="textOnPrimary" style={styles.soft}>
            {t('provider.paymentPending')}
          </AppText>
        </View>
      </View>
    </GradientView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  soft: {
    opacity: 0.85,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  tiles: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tile: {
    flex: 1,
    gap: spacing.xxs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
});
