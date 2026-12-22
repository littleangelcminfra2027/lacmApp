import { UserX } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  EmptyState,
  LoadingView,
  Screen,
  SectionHeader,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';

import { ContactButtons } from '../components/ContactButtons';
import { RatingBreakdown } from '../components/RatingBreakdown';
import { ReviewCard } from '../components/ReviewCard';
import { WorkPhotoGrid } from '../components/WorkPhotoGrid';
import { useWorker } from '../hooks/useWorkers';

type Props = RootStackScreenProps<'WorkerReviews'>;

/** A worker's past work and every review, with the rating breakdown (design 55). */
export function WorkerReviewsScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { data: worker, isPending } = useWorker(route.params.workerId);

  if (isPending) {
    return <LoadingView />;
  }
  if (!worker) {
    return (
      <Screen edges={['bottom']} header={<AppHeader onBack={navigation.goBack} />}>
        <EmptyState icon={UserX} title={t('workers.notFound')} />
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={worker.name}
          subtitle={t('workers.photosAndReviews')}
          onBack={navigation.goBack}
        />
      }
      footer={<ContactButtons phone={worker.phone} size="lg" />}
      contentStyle={styles.content}
    >
      <View style={styles.section}>
        <SectionHeader
          title={t('workers.pastWork')}
          hint={String(worker.pastWork.length)}
        />
        <WorkPhotoGrid items={worker.pastWork} />
      </View>

      <View style={styles.section}>
        <SectionHeader title={t('workers.reviews')} hint={String(worker.reviewCount)} />
        <RatingBreakdown worker={worker} />
        {worker.reviews.length > 0 ? (
          worker.reviews.map(review => <ReviewCard key={review.id} review={review} />)
        ) : (
          <AppText color="textSecondary">{t('workers.noReviews')}</AppText>
        )}
        {worker.reviews.length < worker.reviewCount ? (
          <AppText variant="caption" color="textSecondary">
            {t('workers.latestReviews', { count: worker.reviews.length })}
          </AppText>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
});
