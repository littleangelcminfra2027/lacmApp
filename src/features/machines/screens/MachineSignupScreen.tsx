import { zodResolver } from '@hookform/resolvers/zod';
import { Truck, UserRound } from 'lucide-react-native';
import { Controller, useForm, type Control } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, Button, Chip, Screen, TextField } from '@/components';
import { AddressFields, FormSection, useFieldErrorText } from '@/forms';
import { useBackHandler } from '@/hooks/useBackHandler';
import { useSessionStore } from '@/store/sessionStore';
import { spacing } from '@/theme';

import { MACHINE_TYPES, SERVICE_RADIUS_OPTIONS_KM } from '../constants/machineTypes';
import { useSaveMachineListing } from '../hooks/useSaveMachineListing';
import {
  EMPTY_MACHINE_LISTING,
  machineListingSchema,
  type MachineListingInput,
  type MachineListingValues,
} from '../schemas/machineListingSchema';

type RateField = 'ratePerHour' | 'ratePerDay' | 'ratePerTrip';

const RATE_FIELDS: readonly {
  name: RateField;
  labelKey: `machineSignup.${RateField}`;
}[] = [
  { name: 'ratePerHour', labelKey: 'machineSignup.ratePerHour' },
  { name: 'ratePerDay', labelKey: 'machineSignup.ratePerDay' },
  { name: 'ratePerTrip', labelKey: 'machineSignup.ratePerTrip' },
];

function RateInputs({
  control,
}: {
  control: Control<MachineListingInput, unknown, MachineListingValues>;
}) {
  const { t } = useTranslation();
  const errorText = useFieldErrorText();

  return (
    <View style={styles.row}>
      {RATE_FIELDS.map(({ name, labelKey }) => (
        <View key={name} style={styles.flex}>
          <Controller
            control={control}
            name={name}
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <TextField
                label={t(labelKey)}
                prefix="₹"
                value={value}
                onChangeText={text => onChange(text.replace(/\D/g, ''))}
                onBlur={onBlur}
                placeholder={
                  name === 'ratePerTrip' ? t('machineSignup.optional') : undefined
                }
                keyboardType="number-pad"
                maxLength={6}
                error={errorText(fieldState.error)}
              />
            )}
          />
        </View>
      ))}
    </View>
  );
}

/** "Add your machine" (design screen 9), shown after picking the machine owner role. */
export function MachineSignupScreen() {
  const { t } = useTranslation();
  const user = useSessionStore(state => state.user);
  const clearRole = useSessionStore(state => state.clearRole);
  useBackHandler(clearRole);
  const saveListing = useSaveMachineListing();
  const errorText = useFieldErrorText();

  const { control, handleSubmit, watch } = useForm<
    MachineListingInput,
    unknown,
    MachineListingValues
  >({
    resolver: zodResolver(machineListingSchema),
    defaultValues: EMPTY_MACHINE_LISTING,
  });

  const submit = handleSubmit(listing => {
    if (user) {
      // On success the session store changes and the navigator moves to Home by itself.
      saveListing.mutate({ user, listing });
    }
  });

  const operatorIncluded = watch('operatorIncluded');

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('machineSignup.title')}
          subtitle={t('role.machine_owner.name')}
          onBack={clearRole}
        />
      }
      footer={
        <>
          {saveListing.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('machineSignup.saveFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('machineSignup.save')}
            onPress={submit}
            loading={saveListing.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <FormSection title={t('machineSignup.typeTitle')}>
        <Controller
          control={control}
          name="machineType"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips} accessibilityRole="radiogroup">
              {MACHINE_TYPES.map(type => (
                <Chip
                  key={type}
                  label={t(`machineTypes.${type}`)}
                  selected={value === type}
                  onPress={() => onChange(type)}
                />
              ))}
            </View>
          )}
        />
      </FormSection>

      <FormSection title={t('machineSignup.detailsTitle')}>
        <Controller
          control={control}
          name="model"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('machineSignup.modelLabel')}
              icon={Truck}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('machineSignup.modelPlaceholder')}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <View style={styles.row}>
          <View style={styles.flex}>
            <Controller
              control={control}
              name="year"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <TextField
                  label={t('machineSignup.yearLabel')}
                  value={value}
                  onChangeText={text => onChange(text.replace(/\D/g, ''))}
                  onBlur={onBlur}
                  placeholder="2021"
                  keyboardType="number-pad"
                  maxLength={4}
                  error={errorText(fieldState.error)}
                />
              )}
            />
          </View>
          <View style={styles.flex}>
            <Controller
              control={control}
              name="numberPlate"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <TextField
                  label={t('machineSignup.plateLabel')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="RJ 14 GB 4521"
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={13}
                  error={errorText(fieldState.error)}
                />
              )}
            />
          </View>
        </View>
      </FormSection>

      <FormSection title={t('machineSignup.ratesTitle')}>
        <RateInputs control={control} />
      </FormSection>

      <FormSection title={t('machineSignup.operatorTitle')}>
        <AppText variant="label" color="textSecondary">
          {t('machineSignup.operatorQuestion')}
        </AppText>
        <Controller
          control={control}
          name="operatorIncluded"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips} accessibilityRole="radiogroup">
              <Chip
                label={t('common.yes')}
                selected={value}
                onPress={() => onChange(true)}
              />
              <Chip
                label={t('common.no')}
                selected={!value}
                onPress={() => onChange(false)}
              />
            </View>
          )}
        />
        {operatorIncluded ? (
          <Controller
            control={control}
            name="operatorName"
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <TextField
                label={t('machineSignup.operatorName')}
                icon={UserRound}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="words"
                error={errorText(fieldState.error)}
              />
            )}
          />
        ) : null}
      </FormSection>

      <FormSection title={t('machineSignup.radiusTitle')}>
        <AppText variant="label" color="textSecondary">
          {t('machineSignup.radiusLabel')}
        </AppText>
        <Controller
          control={control}
          name="serviceRadiusKm"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips} accessibilityRole="radiogroup">
              {SERVICE_RADIUS_OPTIONS_KM.map(km => (
                <Chip
                  key={km}
                  label={t('workers.distanceKm', { km })}
                  selected={value === km}
                  onPress={() => onChange(km)}
                />
              ))}
            </View>
          )}
        />
      </FormSection>

      <AddressFields control={control} title={t('machineSignup.parkingTitle')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
