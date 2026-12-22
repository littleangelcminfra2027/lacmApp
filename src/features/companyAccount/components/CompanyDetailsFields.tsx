import { Building2, Mail, MapPin, User } from 'lucide-react-native';
import { Controller, type Control } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Chip, TextField } from '@/components';
import { COMPANY_SECTORS, INDIAN_STATES } from '@/features/network';
import { FormSection, useFieldErrorText } from '@/forms';
import { spacing } from '@/theme';

import { COMPANY_TYPES } from '../constants/companyAccount';
import type {
  CompanySignupInput,
  CompanySignupValues,
} from '../schemas/companySignupSchema';

import { LevelPicker } from './LevelPicker';

export interface CompanyDetailsFieldsProps {
  control: Control<CompanySignupInput, unknown, CompanySignupValues>;
}

/** Step 1 of company signup: the company and the person registering it (design 44). */
export function CompanyDetailsFields({ control }: CompanyDetailsFieldsProps) {
  const { t } = useTranslation();
  const errorText = useFieldErrorText();

  return (
    <>
      <FormSection title={t('companySignup.companyDetails')}>
        <Controller
          control={control}
          name="companyName"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('companySignup.companyName')}
              icon={Building2}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="words"
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="companyType"
          render={({ field: { value, onChange } }) => (
            <View style={styles.group}>
              <AppText variant="label" color="textSecondary">
                {t('companySignup.companyType')}
              </AppText>
              <View style={styles.chips}>
                {COMPANY_TYPES.map(type => (
                  <Chip
                    key={type}
                    label={t(`companySignup.types.${type}`)}
                    selected={value === type}
                    onPress={() => onChange(type)}
                  />
                ))}
              </View>
            </View>
          )}
        />
        <Controller
          control={control}
          name="gstin"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('companySignup.gstin')}
              placeholder={t('companySignup.gstinPlaceholder')}
              value={value}
              onChangeText={text => onChange(text.toUpperCase())}
              onBlur={onBlur}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={15}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="headOffice"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('companySignup.headOffice')}
              icon={MapPin}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>

      <Controller
        control={control}
        name="sectors"
        render={({ field: { value, onChange }, fieldState }) => (
          <View style={styles.group}>
            <AppText variant="subheading" accessibilityRole="header">
              {t('companySignup.sectors')}
            </AppText>
            <View style={styles.chips}>
              {COMPANY_SECTORS.map(sector => {
                const selected = value.includes(sector);
                return (
                  <Chip
                    key={sector}
                    label={t(`network.sectors.${sector}`)}
                    selected={selected}
                    onPress={() =>
                      onChange(
                        selected
                          ? value.filter(item => item !== sector)
                          : [...value, sector],
                      )
                    }
                  />
                );
              })}
            </View>
            {fieldState.error ? (
              <AppText variant="caption" color="danger">
                {errorText(fieldState.error)}
              </AppText>
            ) : null}
          </View>
        )}
      />

      <Controller
        control={control}
        name="states"
        render={({ field: { value, onChange }, fieldState }) => (
          <View style={styles.group}>
            <AppText variant="subheading" accessibilityRole="header">
              {t('companySignup.states')}
            </AppText>
            <View style={styles.chips}>
              {INDIAN_STATES.map(state => {
                const selected = value.includes(state);
                return (
                  <Chip
                    key={state}
                    label={t(`network.states.${state}`)}
                    selected={selected}
                    onPress={() =>
                      onChange(
                        selected
                          ? value.filter(item => item !== state)
                          : [...value, state],
                      )
                    }
                  />
                );
              })}
            </View>
            {fieldState.error ? (
              <AppText variant="caption" color="danger">
                {errorText(fieldState.error)}
              </AppText>
            ) : null}
          </View>
        )}
      />

      <FormSection title={t('companySignup.authorisedPerson')}>
        <Controller
          control={control}
          name="officers.0.name"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('companySignup.officerName')}
              icon={User}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="words"
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="officers.0.level"
          render={({ field: { value, onChange } }) => (
            <LevelPicker value={value} onChange={onChange} />
          )}
        />
        <Controller
          control={control}
          name="officers.0.email"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('companySignup.workEmail')}
              icon={Mail}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>
    </>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
