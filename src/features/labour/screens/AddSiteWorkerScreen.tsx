import { zodResolver } from '@hookform/resolvers/zod';
import { Phone, UserRound } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, Button, Chip, Screen, TextField } from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';

import { SITE_WORKER_SKILLS } from '../constants/labour';
import { useAddSiteWorker } from '../hooks/useLabour';
import {
  addSiteWorkerSchema,
  EMPTY_SITE_WORKER,
  type AddSiteWorkerInput,
  type AddSiteWorkerValues,
} from '../schemas/addSiteWorkerSchema';

type Props = RootStackScreenProps<'AddSiteWorker'>;

/** Adds someone to a site's labour list so their attendance can be marked. */
export function AddSiteWorkerScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { siteId, siteName } = route.params;
  const errorText = useFieldErrorText();
  const addWorker = useAddSiteWorker(siteId);

  const { control, handleSubmit } = useForm<
    AddSiteWorkerInput,
    unknown,
    AddSiteWorkerValues
  >({
    resolver: zodResolver(addSiteWorkerSchema),
    defaultValues: EMPTY_SITE_WORKER,
  });

  const submit = handleSubmit(values => {
    addWorker.mutate(values, { onSuccess: () => navigation.goBack() });
  });

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('labour.addWorker')}
          subtitle={siteName}
          onBack={navigation.goBack}
        />
      }
      footer={
        <>
          {addWorker.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('labour.addWorkerFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('labour.saveWorker')}
            onPress={submit}
            loading={addWorker.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <FormSection title={t('labour.workerDetails')}>
        <Controller
          control={control}
          name="name"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('labour.workerName')}
              icon={UserRound}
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
          name="dailyRate"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('labour.dailyRate')}
              prefix="₹"
              value={value}
              onChangeText={text => onChange(text.replace(/\D/g, ''))}
              onBlur={onBlur}
              keyboardType="number-pad"
              maxLength={5}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="phone"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('labour.phoneOptional')}
              icon={Phone}
              prefix="+91"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="phone-pad"
              maxLength={11}
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>

      <FormSection title={t('labour.workerSkill')}>
        <Controller
          control={control}
          name="skill"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips} accessibilityRole="radiogroup">
              {SITE_WORKER_SKILLS.map(skill => (
                <Chip
                  key={skill}
                  label={t(`skills.${skill}`)}
                  selected={value === skill}
                  onPress={() => onChange(skill)}
                />
              ))}
            </View>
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
});
