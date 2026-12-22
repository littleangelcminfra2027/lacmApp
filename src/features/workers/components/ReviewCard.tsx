import { StyleSheet, View } from 'react-native';

import { AppText, Avatar, Card, Rating } from '@/components';
import { spacing } from '@/theme';

import type { WorkerReview } from '../api/types';

export function ReviewCard({ review }: { review: WorkerReview }) {
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Avatar name={review.authorName} size={36} tone="accent" />
        <View style={styles.author}>
          <AppText variant="bodyStrong">{review.authorName}</AppText>
          <AppText variant="caption" color="textMuted">
            {review.area} · {review.dateLabel}
          </AppText>
        </View>
        <Rating value={review.rating} />
      </View>
      <AppText color="textSecondary">{review.text}</AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  author: {
    flex: 1,
  },
});
