import { zodResolver } from '@hookform/resolvers/zod';
import { CircleCheck, Phone, UserRound } from 'lucide-react-native';
import { Controller, useForm, type FieldError } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  Chip,
  NumberStepper,
  Screen,
  TextField,
} from '@/components';
import { AddressFields, FormSection, useFieldErrorText } from '@/forms';
import { useBackHandler } from '@/hooks/useBackHandler';
import { useSessionStore } from '@/store/sessionStore';
import { colors, spacing } from '@/theme';
import { toDisplayPhone } from '@/utils/phone';

import { SkillPicker } from '../components/SkillPicker';
import { MAX_SKILLS, WORK_RADIUS_OPTIONS_KM } from '../constants/skills';
import { useSaveWorkerProfile } from '../hooks/useSaveWorkerProfile';
import {
  EMPTY_WORKER_PROFILE,
  workerProfileSchema,
  type WorkerProfileInput,
  type WorkerProfileValues,
} from '../schemas/workerProfileSchema';

const MAX_EXPERIENCE_YEARS = 60;

/** "Create worker profile" (design screen 8), shown after picking the worker role. */
export function WorkerSignupScreen() {
  const { t } = useTranslation();
  const user = useSessionStore(state => state.user);
  const clearRole = useSessionStore(state => state.clearRole);
  useBackHandler(clearRole);
  const saveProfile = useSaveWorkerProfile();

  const { control, handleSubmit, watch } = useForm<
    WorkerProfileInput,
    unknown,
    WorkerProfileValues
  >({
    resolver: zodResolver(workerProfileSchema),
    defaultValues: EMPTY_WORKER_PROFILE,
  });

  const errorText = useFieldErrorText();

  const submit = handleSubmit(profile => {
    if (user) {
      // On success the session store changes and the navigator moves to Home by itself.
      saveProfile.mutate({ user, profile });
    }
  });

  const skillCount = watch('skills').length;

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('workerSignup.title')}
          subtitle={t('workerSignup.subtitle')}
          onBack={clearRole}
        />
      }
      footer={
        <>
          {saveProfile.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('workerSignup.saveFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('workerSignup.save')}
            onPress={submit}
            loading={saveProfile.isPending}
          />
          <AppText variant="caption" color="textMuted" align="center">
            {t('workerSignup.privacy')}
          </AppText>
        </>
      }
      contentStyle={styles.content}
    >
      <Card style={styles.card}>
        <Controller
          control={control}
          name="fullName"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('workerSignup.nameLabel')}
              icon={UserRound}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('workerSignup.namePlaceholder')}
              autoCapitalize="words"
              textContentType="name"
              error={errorText(fieldState.error)}
            />
          )}
        />
        {user ? (
          <TextField
            label={t('workerSignup.mobileLabel')}
            icon={Phone}
            value={user.phone ? toDisplayPhone(user.phone) : ''}
            editable={false}
            right={
              <View style={styles.verified}>
                <CircleCheck size={14} color={colors.success} />
                <AppText variant="tiny" color="success">
                  {t('workerSignup.otpVerified')}
                </AppText>
              </View>
            }
          />
        ) : null}
      </Card>

      <Controller
        control={control}
        name="skills"
        render={({ field: { value, onChange }, fieldState }) => (
          <FormSection
            title={t('workerSignup.skillsTitle')}
            hint={t('workerSignup.skillsCount', { count: skillCount, max: MAX_SKILLS })}
          >
            <SkillPicker value={value} onChange={onChange} />
            {fieldState.error ? (
              <AppText variant="caption" color="danger">
                {errorText(fieldState.error as FieldError)}
              </AppText>
            ) : null}
          </FormSection>
        )}
      />

      <FormSection title={t('workerSignup.experienceTitle')}>
        <View style={styles.row}>
          <View style={styles.flex}>
            <AppText variant="label" color="textSecondary" style={styles.label}>
              {t('workerSignup.experienceLabel')}
            </AppText>
            <Controller
              control={control}
              name="experienceYears"
              render={({ field: { value, onChange } }) => (
                <NumberStepper
                  value={value}
                  onChange={onChange}
                  max={MAX_EXPERIENCE_YEARS}
                  formatValue={years => t('workers.years', { count: years })}
                  accessibilityLabel={t('workerSignup.experienceLabel')}
                />
              )}
            />
          </View>
          <View style={styles.flex}>
            <Controller
              control={control}
              name="dailyRate"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <TextField
                  label={t('workerSignup.rateLabel')}
                  prefix="₹"
                  value={value}
                  onChangeText={text => onChange(text.replace(/\D/g, ''))}
                  onBlur={onBlur}
                  placeholder={t('workerSignup.ratePlaceholder')}
                  keyboardType="number-pad"
                  maxLength={5}
                  right={
                    <AppText variant="caption" color="textMuted">
                      {t('common.perDay')}
                    </AppText>
                  }
                  error={errorText(fieldState.error)}
                />
              )}
            />
          </View>
        </View>
      </FormSection>

      <FormSection title={t('workerSignup.radiusTitle')}>
        <AppText variant="label" color="textSecondary">
          {t('workerSignup.radiusLabel')}
        </AppText>
        <Controller
          control={control}
          name="workRadiusKm"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips} accessibilityRole="radiogroup">
              {WORK_RADIUS_OPTIONS_KM.map(km => (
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

      <AddressFields control={control} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  card: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  label: {
    marginBottom: spacing.xs,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
});
