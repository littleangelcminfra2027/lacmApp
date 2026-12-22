import { zodResolver } from '@hookform/resolvers/zod';
import { ClipboardList, MapPin, Send, Zap } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Switch, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  DayStripPicker,
  IconTile,
  NumberStepper,
  Screen,
  SegmentedControl,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { MainTabScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { formatRupees } from '@/utils/format';

import { TradePicker } from '../components/TradePicker';
import {
  MAX_WORKERS_PER_JOB,
  PAY_TYPES,
  START_DATE_WINDOW_DAYS,
  TYPICAL_DAILY_RATES,
} from '../constants/trades';
import { usePostJob } from '../hooks/useJobs';
import {
  emptyPostJob,
  postJobSchema,
  type PostJobInput,
  type PostJobValues,
} from '../schemas/postJobSchema';

type Props = MainTabScreenProps<'PostJob'>;

/** "Post a job" (design screen 22). Workers nearby see it and apply. */
export function PostJobScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const errorText = useFieldErrorText();
  const postJob = usePostJob();

  const { control, handleSubmit, reset, watch } = useForm<
    PostJobInput,
    unknown,
    PostJobValues
  >({
    resolver: zodResolver(postJobSchema),
    defaultValues: emptyPostJob(),
  });

  const submit = handleSubmit(values => {
    postJob.mutate(values, {
      onSuccess: () => {
        reset(emptyPostJob());
        navigation.navigate('MyJobs');
      },
    });
  });

  const trade = watch('trade');
  const typicalRate = TYPICAL_DAILY_RATES[trade];

  return (
    <Screen
      scroll
      edges={[]}
      header={
        <AppHeader
          title={t('jobs.postTitle')}
          onBack={() => navigation.navigate('Home')}
          right={
            <Button
              title={t('jobs.myJobsTitle')}
              onPress={() => navigation.navigate('MyJobs')}
              variant="secondary"
              size="md"
              icon={ClipboardList}
            />
          }
        />
      }
      footer={
        <>
          {postJob.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('jobs.postFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('jobs.post')}
            icon={Send}
            onPress={submit}
            loading={postJob.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <View style={styles.section}>
        <AppText variant="subheading" accessibilityRole="header">
          {t('jobs.tradeTitle')}
        </AppText>
        <Controller
          control={control}
          name="trade"
          render={({ field: { value, onChange } }) => (
            <TradePicker value={value} onChange={onChange} />
          )}
        />
      </View>

      <FormSection title={t('jobs.describeTitle')}>
        <Controller
          control={control}
          name="description"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('jobs.describeLabel')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('jobs.describePlaceholder')}
              multiline
              maxLength={500}
              style={styles.description}
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>

      <FormSection title={t('jobs.scheduleTitle')}>
        <Controller
          control={control}
          name="siteLocation"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('jobs.siteLabel')}
              icon={MapPin}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('jobs.sitePlaceholder')}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <AppText variant="label" color="textSecondary">
          {t('jobs.startDateLabel')}
        </AppText>
        <Controller
          control={control}
          name="startDate"
          render={({ field: { value, onChange }, fieldState }) => (
            <>
              <DayStripPicker
                value={value}
                onChange={onChange}
                dayCount={START_DATE_WINDOW_DAYS}
                todayLabel={t('jobs.today')}
                accessibilityLabel={t('jobs.startDateLabel')}
              />
              {fieldState.error ? (
                <AppText variant="caption" color="danger">
                  {errorText(fieldState.error)}
                </AppText>
              ) : null}
            </>
          )}
        />
        <AppText variant="label" color="textSecondary">
          {t('jobs.workersLabel')}
        </AppText>
        <Controller
          control={control}
          name="workersNeeded"
          render={({ field: { value, onChange } }) => (
            <NumberStepper
              value={value}
              onChange={onChange}
              min={1}
              max={MAX_WORKERS_PER_JOB}
              accessibilityLabel={t('jobs.workersLabel')}
            />
          )}
        />
      </FormSection>

      <FormSection title={t('jobs.budgetTitle')}>
        <Controller
          control={control}
          name="payType"
          render={({ field: { value, onChange } }) => (
            <SegmentedControl
              options={PAY_TYPES.map(payType => ({
                value: payType,
                label: t(`jobs.payTypes.${payType}`),
              }))}
              value={value}
              onChange={onChange}
              accessibilityLabel={t('jobs.budgetTitle')}
            />
          )}
        />
        <Controller
          control={control}
          name="budget"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('jobs.budgetLabel')}
              prefix="₹"
              value={value}
              onChangeText={text => onChange(text.replace(/\D/g, ''))}
              onBlur={onBlur}
              keyboardType="number-pad"
              maxLength={8}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <AppText variant="caption" color="textSecondary">
          {t('jobs.typicalRate', {
            min: formatRupees(typicalRate.min),
            max: formatRupees(typicalRate.max),
          })}
        </AppText>
      </FormSection>

      <Controller
        control={control}
        name="urgent"
        render={({ field: { value, onChange } }) => (
          <Card style={[styles.urgent, value && styles.urgentOn]}>
            <IconTile icon={Zap} tone="solidAccent" />
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{t('jobs.urgentTitle')}</AppText>
              <AppText variant="caption" color="textSecondary">
                {t('jobs.urgentHint')}
              </AppText>
            </View>
            <Switch
              value={value}
              onValueChange={onChange}
              trackColor={{ true: colors.primaryLight, false: colors.borderStrong }}
              thumbColor={colors.surface}
              accessibilityLabel={t('jobs.urgentTitle')}
            />
          </Card>
        )}
      />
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
  flex: {
    flex: 1,
  },
  description: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  urgent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.accentMuted,
    backgroundColor: colors.accentSoft,
  },
  urgentOn: {
    borderColor: colors.accent,
  },
});
