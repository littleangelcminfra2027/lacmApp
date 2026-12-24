import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Card } from '@/components';
import { colors, radius, spacing } from '@/theme';

import type { Worker } from '../api/types';
import { ratingShares, STAR_ROWS } from '../utils/ratings';

/** The average rating and a bar for each number of stars (design 55). */
export function RatingBreakdown({ worker }: { worker: Worker }) {
  const { t } = useTranslation();
  const shares = ratingShares(worker.ratingCounts);

  return (
    <Card style={styles.card}>
      <View style={styles.average}>
        <AppText variant="display">{worker.rating.toFixed(1)}</AppText>
        <AppText variant="caption" color="textSecondary">
          {t('workers.reviewCount', { count: worker.reviewCount })}
        </AppText>
      </View>
      <View style={styles.bars}>
        {STAR_ROWS.map(stars => (
          <View
            key={stars}
            style={styles.row}
            accessible
            accessibilityLabel={t('workers.starShare', {
              count: stars,
              reviews: worker.ratingCounts[stars],
            })}
          >
            <AppText variant="caption" color="textSecondary" style={styles.star}>
              {String(stars)}
            </AppText>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${shares[stars]}%` }]} />
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  average: {
    alignItems: 'center',
  },
  bars: {
    flex: 1,
    gap: spacing.xxs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  star: {
    width: 12,
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
});
