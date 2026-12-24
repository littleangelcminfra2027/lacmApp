import { MapPin, MessageCircle, ShieldCheck, Truck } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingView,
  Rating,
  Screen,
} from '@/components';
import { SaveButton } from '@/features/saved';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, radius, spacing } from '@/theme';
import { formatDistanceKm } from '@/utils/format';

import type { RentalMachine } from '../api/types';
import { RateTiles } from '../components/RateTiles';
import { useMachine } from '../hooks/useRentals';
import { headlineRate } from '../utils/estimate';

type Props = RootStackScreenProps<'MachineProfile'>;

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

function MachineDetails({ machine }: { machine: RentalMachine }) {
  const { t } = useTranslation();
  const facts = [
    { label: t('rentals.model'), value: machine.model },
    { label: t('rentals.year'), value: String(machine.year) },
    { label: t('rentals.numberPlate'), value: machine.numberPlate },
    ...machine.specs.map(spec => ({
      label: t(`rentals.specs.${spec.key}`),
      value: spec.value,
    })),
  ];
  return (
    <Card style={styles.facts}>
      {facts.map(fact => (
        <Fact key={fact.label} label={fact.label} value={fact.value} />
      ))}
    </Card>
  );
}

/** Heart in the header that keeps the machine in Saved. */
function SaveMachineButton({ machine }: { machine: RentalMachine }) {
  const headline = headlineRate(machine);
  if (!headline) {
    return null;
  }
  return (
    <SaveButton
      kind="machines"
      tone="onDark"
      name={machine.title}
      item={{
        id: machine.id,
        title: machine.title,
        ownerName: machine.ownerName,
        area: machine.area,
        distanceKm: machine.distanceKm,
        rating: machine.rating,
        rate: headline.rate,
        rateUnit: headline.unit,
        availableToday: machine.availableToday,
      }}
    />
  );
}

/** "Machine profile" (design screen 18). */
export function MachineProfileScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { machineId, site } = route.params;
  const { data: machine, isPending, isError } = useMachine(machineId);

  return (
    <Screen
      edges={['bottom']}
      header={
        <AppHeader
          title={machine?.model ?? ''}
          onBack={navigation.goBack}
          right={machine ? <SaveMachineButton machine={machine} /> : undefined}
        />
      }
      footer={
        machine ? (
          <View style={styles.buttons}>
            <Button
              title={t('rentals.chat')}
              onPress={() =>
                navigation.navigate('Chat', {
                  peer: {
                    id: machine.ownerId,
                    name: machine.ownerName,
                    phone: machine.ownerPhone,
                    verified: machine.verified,
                  },
                })
              }
              variant="secondary"
              icon={MessageCircle}
              style={styles.flex}
            />
            <Button
              title={t('rentals.bookNow')}
              onPress={() => navigation.navigate('MachineBooking', { machineId, site })}
              variant="accent"
              style={styles.wide}
            />
          </View>
        ) : undefined
      }
    >
      {isPending ? (
        <LoadingView />
      ) : isError || !machine ? (
        <EmptyState icon={Truck} title={t('rentals.notFound')} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero} importantForAccessibility="no-hide-descendants">
            <Truck size={36} color={colors.accentDark} />
            <AppText variant="label" color="accentDark">
              {t('rentals.modelYear', { model: machine.model, year: machine.year })}
            </AppText>
          </View>

          <View style={styles.titleBlock}>
            <AppText variant="title">{machine.title}</AppText>
            <View style={styles.meta}>
              <Rating value={machine.rating} reviewCount={machine.reviewCount} />
              {machine.verified ? (
                <Badge label={t('common.verified')} tone="success" icon={ShieldCheck} />
              ) : null}
              <AppText
                variant="label"
                color={machine.availableToday ? 'success' : 'textSecondary'}
              >
                {machine.availableToday
                  ? t('home.availableToday')
                  : t('rentals.availableTomorrow')}
              </AppText>
            </View>
            <View style={styles.meta}>
              <MapPin size={14} color={colors.textMuted} />
              <AppText variant="caption" color="textSecondary">
                {t('rentals.location', {
                  area: machine.area,
                  distance: formatDistanceKm(machine.distanceKm),
                  radius: machine.serviceRadiusKm,
                })}
              </AppText>
            </View>
          </View>

          <AppText variant="subheading" accessibilityRole="header">
            {t('rentals.rates')}
          </AppText>
          <RateTiles rates={machine.rates} />

          <AppText variant="subheading" accessibilityRole="header">
            {t('rentals.details')}
          </AppText>
          <MachineDetails machine={machine} />

          <AppText variant="subheading" accessibilityRole="header">
            {t('rentals.ownerAndOperator')}
          </AppText>
          <Card style={styles.people}>
            <View style={styles.person}>
              <Avatar name={machine.ownerName} size={44} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{machine.ownerName}</AppText>
                <AppText variant="caption" color="textSecondary">
                  {t('rentals.ownerMeta', {
                    year: machine.ownerSinceYear,
                    count: machine.ownerBookings,
                  })}
                </AppText>
              </View>
            </View>
            {machine.operator ? (
              <View style={[styles.person, styles.divider]}>
                <Avatar name={machine.operator.name} size={44} tone="accent" />
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{machine.operator.name}</AppText>
                  <AppText variant="caption" color="textSecondary">
                    {t('rentals.operatorMeta', {
                      years: machine.operator.yearsOnMachine,
                    })}
                  </AppText>
                </View>
              </View>
            ) : null}
          </Card>

          {machine.pastWork.length > 0 ? (
            <>
              <AppText variant="subheading" accessibilityRole="header">
                {t('workers.pastWork')}
              </AppText>
              <View style={styles.tags}>
                {machine.pastWork.map(work => (
                  <Badge key={work} label={work} tone="accent" />
                ))}
              </View>
            </>
          ) : null}

          <AppText variant="subheading" accessibilityRole="header">
            {t('workers.reviews')}
          </AppText>
          {machine.reviews.length === 0 ? (
            <AppText color="textSecondary">{t('workers.noReviews')}</AppText>
          ) : (
            machine.reviews.map(review => (
              <Card key={review.id} style={styles.review}>
                <View style={styles.reviewTop}>
                  <AppText variant="bodyStrong" style={styles.flex}>
                    {review.authorName}
                  </AppText>
                  <Rating value={review.rating} />
                </View>
                <AppText>{review.text}</AppText>
                <AppText variant="caption" color="textMuted">
                  {review.area}
                </AppText>
              </Card>
            ))
          )}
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
  hero: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
  },
  titleBlock: {
    gap: spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.md,
  },
  fact: {
    width: '50%',
    gap: spacing.xxs,
  },
  people: {
    paddingVertical: spacing.xs,
  },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  review: {
    gap: spacing.xs,
  },
  reviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  wide: {
    flex: 2,
  },
});
