import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Send, ShieldCheck, Truck, UserRound } from 'lucide-react-native';
import { useEffect, type ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  DayStripPicker,
  EmptyState,
  IconTile,
  LoadingView,
  NumberStepper,
  Rating,
  Screen,
  TextField,
} from '@/components';
import { useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { formatDistanceKm, formatHour, formatRupees } from '@/utils/format';

import {
  BOOKING_WINDOW_DAYS,
  MAX_BOOKING_QUANTITY,
  START_HOURS,
} from '../constants/rentals';
import { RateTiles } from '../components/RateTiles';
import { useMachine, useRequestBooking } from '../hooks/useRentals';
import {
  bookingSchema,
  emptyBooking,
  type BookingInput,
  type BookingValues,
} from '../schemas/bookingSchema';
import { bookingEstimate, headlineRate } from '../utils/estimate';

type Props = RootStackScreenProps<'MachineBooking'>;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="subheading" accessibilityRole="header">
        {title}
      </AppText>
      {children}
    </View>
  );
}

/** "Book machine" (design screen 19): pick the rate, day, time and site, then send a request. */
export function MachineBookingScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { machineId, site } = route.params;
  const errorText = useFieldErrorText();
  const { data: machine, isPending } = useMachine(machineId);
  const request = useRequestBooking();

  const { control, handleSubmit, reset, setValue, getValues, watch } = useForm<
    BookingInput,
    unknown,
    BookingValues
  >({
    resolver: zodResolver(bookingSchema),
    defaultValues: emptyBooking('hour', site ? `${site.name}, ${site.address}` : ''),
  });

  // Start on the first way this machine is offered, e.g. per trip for a mixer.
  useEffect(() => {
    const headline = machine ? headlineRate(machine) : null;
    if (headline) {
      reset(emptyBooking(headline.unit, site ? `${site.name}, ${site.address}` : ''));
    }
  }, [machine, site, reset]);

  const [rateUnit, quantity] = watch(['rateUnit', 'quantity']);
  const estimate = machine ? bookingEstimate(machine, rateUnit, quantity) : null;

  const submit = handleSubmit(values => {
    if (!machine) {
      return;
    }
    request.mutate(
      { machine, siteId: site?.id ?? null, values },
      {
        onSuccess: booking =>
          navigation.replace('BookingSent', { bookingId: booking.id }),
      },
    );
  });

  if (isPending) {
    return <LoadingView />;
  }
  if (!machine) {
    return <EmptyState icon={Truck} title={t('rentals.notFound')} />;
  }

  const quantityLabel = t(`rentals.quantity.${rateUnit}`);

  return (
    <Screen
      edges={['bottom']}
      header={<AppHeader title={t('rentals.bookTitle')} onBack={navigation.goBack} />}
      footer={
        <>
          {request.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('rentals.requestFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('rentals.requestBooking')}
            onPress={submit}
            loading={request.isPending}
            variant="accent"
            icon={Send}
          />
        </>
      }
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.machine}>
          <AppText variant="heading">{machine.title}</AppText>
          <View style={styles.meta}>
            <Avatar name={machine.ownerName} size={28} />
            <AppText variant="label">{machine.ownerName}</AppText>
            {machine.verified ? (
              <Badge label={t('common.verified')} tone="success" icon={ShieldCheck} />
            ) : null}
            <Rating value={machine.rating} reviewCount={machine.reviewCount} />
          </View>
          <AppText variant="caption" color="textSecondary">
            {t('rentals.fromYourSite', {
              area: machine.area,
              distance: formatDistanceKm(machine.distanceKm),
            })}
          </AppText>
        </View>

        <Section title={t('rentals.chooseRate')}>
          <Controller
            control={control}
            name="rateUnit"
            render={({ field: { value, onChange } }) => (
              <RateTiles
                rates={machine.rates}
                value={value}
                onChange={unit => {
                  onChange(unit);
                  // Six days is fine, but six trips may not be: keep the count in range.
                  setValue(
                    'quantity',
                    Math.min(getValues('quantity'), MAX_BOOKING_QUANTITY[unit]),
                  );
                }}
              />
            )}
          />
          {machine.operator ? (
            <Controller
              control={control}
              name="operatorIncluded"
              render={({ field: { value, onChange } }) => (
                <Card style={styles.operator}>
                  <IconTile icon={UserRound} size={40} />
                  <View style={styles.flex}>
                    <AppText variant="bodyStrong">
                      {t('rentals.operatorIncluded')}
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      {t('rentals.operatorLine', {
                        name: machine.operator?.name,
                        years: machine.operator?.yearsOnMachine,
                      })}
                    </AppText>
                  </View>
                  <Switch
                    value={value}
                    onValueChange={onChange}
                    trackColor={{ true: colors.primaryLight, false: colors.borderStrong }}
                    thumbColor={colors.surface}
                    accessibilityLabel={t('rentals.operatorIncluded')}
                  />
                </Card>
              )}
            />
          ) : null}
        </Section>

        <Section title={t('rentals.pickDate')}>
          <Controller
            control={control}
            name="date"
            render={({ field: { value, onChange }, fieldState }) => (
              <>
                <DayStripPicker
                  value={value}
                  onChange={onChange}
                  dayCount={BOOKING_WINDOW_DAYS}
                  todayLabel={t('jobs.today')}
                  accessibilityLabel={t('rentals.pickDate')}
                />
                {fieldState.error ? (
                  <AppText variant="caption" color="danger">
                    {errorText(fieldState.error)}
                  </AppText>
                ) : null}
              </>
            )}
          />
          <View style={styles.row}>
            <View style={styles.flex}>
              <AppText variant="label" color="textSecondary">
                {t('rentals.startTime')}
              </AppText>
              <Controller
                control={control}
                name="startHour"
                render={({ field: { value, onChange } }) => (
                  <NumberStepper
                    value={value}
                    onChange={onChange}
                    min={START_HOURS.min}
                    max={START_HOURS.max}
                    formatValue={hour => formatHour(hour, i18n.language)}
                    accessibilityLabel={t('rentals.startTime')}
                  />
                )}
              />
            </View>
            <View style={styles.flex}>
              <AppText variant="label" color="textSecondary">
                {quantityLabel}
              </AppText>
              <Controller
                control={control}
                name="quantity"
                render={({ field: { value, onChange } }) => (
                  <NumberStepper
                    value={value}
                    onChange={onChange}
                    min={1}
                    max={MAX_BOOKING_QUANTITY[rateUnit]}
                    accessibilityLabel={quantityLabel}
                  />
                )}
              />
            </View>
          </View>
        </Section>

        <Section title={t('rentals.siteLocation')}>
          <Controller
            control={control}
            name="siteLabel"
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <TextField
                label={t('rentals.siteLabel')}
                icon={MapPin}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t('jobs.sitePlaceholder')}
                error={errorText(fieldState.error)}
              />
            )}
          />
        </Section>

        {estimate ? (
          <Section title={t('rentals.estimateTitle')}>
            <Card style={styles.estimate}>
              <View style={styles.spread}>
                <AppText color="textSecondary">
                  {t('rentals.estimateHire', {
                    quantity,
                    unit: t(`rentals.unit.${rateUnit}`),
                    rate: formatRupees(estimate.rate),
                  })}
                </AppText>
                <AppText variant="bodyStrong">{formatRupees(estimate.hire)}</AppText>
              </View>
              {machine.operator ? (
                <View style={styles.spread}>
                  <AppText color="textSecondary">{t('rentals.operator')}</AppText>
                  <AppText variant="bodyStrong">{t('rentals.included')}</AppText>
                </View>
              ) : null}
              <View style={styles.spread}>
                <AppText color="textSecondary">{t('rentals.transport')}</AppText>
                <AppText variant="bodyStrong">
                  {estimate.transport > 0
                    ? formatRupees(estimate.transport)
                    : t('rentals.free')}
                </AppText>
              </View>
              <View style={[styles.spread, styles.total]}>
                <AppText variant="subheading">{t('rentals.totalEstimate')}</AppText>
                <AppText variant="heading" color="primary">
                  {formatRupees(estimate.total)}
                </AppText>
              </View>
              <AppText variant="caption" color="textSecondary">
                {t('rentals.payAfter')}
              </AppText>
            </Card>
          </Section>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.xl,
    paddingBottom: spacing.huge,
  },
  machine: {
    gap: spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  section: {
    gap: spacing.sm,
  },
  operator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
    gap: spacing.xs,
  },
  estimate: {
    gap: spacing.sm,
  },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  total: {
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
