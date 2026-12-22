import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, MapPin } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Chip,
  DatePickerField,
  NumberStepper,
  Screen,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';

import { MAX_FLOORS_ABOVE_GROUND, SITE_WORK_TYPES } from '../constants/sites';
import { useAddSite } from '../hooks/useSites';
import {
  addSiteSchema,
  EMPTY_SITE,
  type AddSiteInput,
  type AddSiteValues,
} from '../schemas/addSiteSchema';
import { floorsLabel } from '../utils/siteUtils';

type Props = RootStackScreenProps<'AddSite'>;

/** "Add a site" (design screen 60). */
export function AddSiteScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const errorText = useFieldErrorText();
  const addSite = useAddSite();

  const { control, handleSubmit } = useForm<AddSiteInput, unknown, AddSiteValues>({
    resolver: zodResolver(addSiteSchema),
    defaultValues: EMPTY_SITE,
  });

  const submit = handleSubmit(values => {
    addSite.mutate(values, {
      onSuccess: site => navigation.replace('SiteOverview', { siteId: site.id }),
    });
  });

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={<AppHeader title={t('sites.addTitle')} onBack={navigation.goBack} />}
      footer={
        <>
          {addSite.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('sites.saveFailed')}
            </AppText>
          ) : null}
          <Button title={t('sites.save')} onPress={submit} loading={addSite.isPending} />
        </>
      }
      contentStyle={styles.content}
    >
      <FormSection title={t('sites.siteTitle')}>
        <Controller
          control={control}
          name="name"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('sites.nameLabel')}
              icon={Building2}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('sites.namePlaceholder')}
              autoCapitalize="words"
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="address"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('sites.addressLabel')}
              icon={MapPin}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('sites.addressPlaceholder')}
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>

      <FormSection title={t('sites.workTypeTitle')}>
        <Controller
          control={control}
          name="workType"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips} accessibilityRole="radiogroup">
              {SITE_WORK_TYPES.map(type => (
                <Chip
                  key={type}
                  label={t(`sites.workTypes.${type}`)}
                  selected={value === type}
                  onPress={() => onChange(type)}
                />
              ))}
            </View>
          )}
        />
      </FormSection>

      <FormSection title={t('sites.detailsTitle')}>
        <View style={styles.floorsRow}>
          <View style={styles.flex}>
            <AppText variant="bodyStrong">{t('sites.floorsLabel')}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('sites.floorsHint')}
            </AppText>
          </View>
          <View style={styles.stepper}>
            <Controller
              control={control}
              name="floorsAboveGround"
              render={({ field: { value, onChange } }) => (
                <NumberStepper
                  value={value}
                  onChange={onChange}
                  min={0}
                  max={MAX_FLOORS_ABOVE_GROUND}
                  formatValue={floorsLabel}
                  accessibilityLabel={t('sites.floorsLabel')}
                />
              )}
            />
          </View>
        </View>
        <Controller
          control={control}
          name="startDate"
          render={({ field: { value, onChange }, fieldState }) => (
            <DatePickerField
              label={t('sites.startDateLabel')}
              value={value}
              onChange={onChange}
              placeholder={t('sites.startDatePlaceholder')}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="budget"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('sites.budgetLabel')}
              prefix="₹"
              value={value}
              onChangeText={text => onChange(text.replace(/\D/g, ''))}
              onBlur={onBlur}
              keyboardType="number-pad"
              maxLength={10}
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  floorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  stepper: {
    width: 150,
  },
});
