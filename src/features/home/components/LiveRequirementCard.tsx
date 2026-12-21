import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Card } from '@/components';
import { colors, radius, spacing } from '@/theme';

import type { LiveRequirement } from '../api/types';

export function LiveRequirementCard({ requirement }: { requirement: LiveRequirement }) {
  const { t } = useTranslation();
  return (
    <Card style={styles.card}>
      <View style={styles.liveRow}>
        <View style={styles.dot} />
        <AppText variant="tiny" color="success">
          {t('common.live')} ·{' '}
          {t('home.minutesAgo', { count: requirement.postedMinutesAgo })}
        </AppText>
      </View>
      <AppText variant="bodyStrong" numberOfLines={1}>
        {requirement.title}
      </AppText>
      <AppText variant="caption" color="textSecondary" numberOfLines={1}>
        {requirement.siteName}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 200,
    padding: spacing.md,
    gap: spacing.xxs,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
  },
});
