import {
  Image as ImageIcon,
  MapPin,
  ShieldCheck,
  Star,
  UserX,
} from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Avatar,
  Badge,
  Card,
  EmptyState,
  IconTile,
  LoadingView,
  SectionHeader,
} from '@/components';
import { SaveButton } from '@/features/saved';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { formatDistanceKm, formatRupees } from '@/utils/format';

import type { Worker } from '../api/types';
import { AvailabilityStrip } from '../components/AvailabilityStrip';
import { ContactButtons } from '../components/ContactButtons';
import { ReviewCard } from '../components/ReviewCard';
import { useWorker } from '../hooks/useWorkers';

type Props = RootStackScreenProps<'WorkerProfile'>;

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="subheading">{value}</AppText>
      <AppText variant="tiny" color="textMuted" align="center">
        {label}
      </AppText>
    </View>
  );
}

function ProfileSummary({ worker }: { worker: Worker }) {
  const { t } = useTranslation();
  return (
    <Card style={styles.summary}>
      <Avatar name={worker.name} size={72} />
      <AppText variant="heading" align="center">
        {worker.name}
      </AppText>
      <View style={styles.badges}>
        {worker.verified ? (
          <Badge label={t('common.verified')} tone="success" icon={ShieldCheck} />
        ) : null}
        {worker.topRated ? (
          <Badge label={t('workers.topRated')} tone="accent" icon={Star} />
        ) : null}
      </View>
      <View style={styles.location}>
        <MapPin size={14} color={colors.textMuted} />
        <AppText variant="caption" color="textSecondary">
          {worker.area} ·{' '}
          {t('workers.away', { distance: formatDistanceKm(worker.distanceKm) })}
        </AppText>
      </View>
      <View style={styles.stats}>
        <Stat
          value={`★ ${worker.rating.toFixed(1)}`}
          label={t('workers.reviewCount', { count: worker.reviewCount })}
        />
        <Stat
          value={t('workers.years', { count: worker.experienceYears })}
          label={t('workers.experience')}
        />
        <Stat value={formatRupees(worker.dailyRate)} label={t('workers.perDay')} />
        <Stat
          value={t('workers.distanceKm', { km: worker.workRadiusKm })}
          label={t('workers.worksWithin')}
        />
      </View>
    </Card>
  );
}

/** A worker's public profile (design screen 17). */
export function WorkerProfileScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { data: worker, isPending, isError, refetch } = useWorker(route.params.workerId);

  const header = (
    <AppHeader
      onBack={navigation.goBack}
      title={worker?.name}
      right={
        worker ? (
          <SaveButton
            kind="workers"
            tone="onDark"
            name={worker.name}
            item={{
              id: worker.id,
              name: worker.name,
              skills: worker.skills,
              area: worker.area,
              distanceKm: worker.distanceKm,
              rating: worker.rating,
              dailyRate: worker.dailyRate,
              verified: worker.verified,
              availableToday: worker.availableToday,
            }}
          />
        ) : undefined
      }
    />
  );

  if (isPending) {
    return (
      <View style={styles.flex}>
        {header}
        <LoadingView />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.flex}>
        {header}
        <EmptyState
          icon={UserX}
          title={t('workers.notFound')}
          actionLabel={t('common.retry')}
          onAction={() => refetch()}
        />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      {header}
      <ScrollView contentContainerStyle={styles.content}>
        <ProfileSummary worker={worker} />

        <View>
          <SectionHeader title={t('workers.skills')} />
          <View style={styles.wrap}>
            {worker.skills.map(skill => (
              <Badge key={skill} label={skill} tone="success" />
            ))}
          </View>
        </View>

        <View>
          <SectionHeader title={t('workers.pastWork')} />
          <View style={styles.wrap}>
            {worker.pastWork.map(item => (
              <Card key={item} style={styles.workTile}>
                <IconTile icon={ImageIcon} size={36} />
                <AppText variant="tiny" align="center">
                  {item}
                </AppText>
              </Card>
            ))}
          </View>
        </View>

        <View>
          <SectionHeader title={t('workers.availability')} />
          <AvailabilityStrip days={worker.availability} />
        </View>

        <View>
          <SectionHeader title={t('workers.reviews')} hint={String(worker.reviewCount)} />
          {worker.reviews.length > 0 ? (
            <View style={styles.reviews}>
              {worker.reviews.map(review => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </View>
          ) : (
            <AppText color="textSecondary">{t('workers.noReviews')}</AppText>
          )}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <ContactButtons phone={worker.phone} size="lg" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.xxl,
    paddingBottom: spacing.huge,
  },
  summary: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  stats: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  workTile: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
  },
  reviews: {
    gap: spacing.md,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
