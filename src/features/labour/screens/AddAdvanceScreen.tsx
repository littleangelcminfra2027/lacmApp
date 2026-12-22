import { zodResolver } from '@hookform/resolvers/zod';
import { NotebookPen } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Avatar,
  Button,
  Card,
  Chip,
  DatePickerField,
  LoadingView,
  RadioMark,
  Screen,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { formatShortDate, toIsoDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import { PAYMENT_METHODS } from '../constants/labour';
import { useAddAdvance, useSiteWorkers } from '../hooks/useLabour';
import {
  addAdvanceSchema,
  emptyAdvance,
  type AddAdvanceInput,
  type AddAdvanceValues,
} from '../schemas/addAdvanceSchema';
import { paydayOf, weekStartOf } from '../utils/wages';

type Props = RootStackScreenProps<'AddAdvance'>;

/** "Add advance" (design screen 61): money paid to a worker before payday. */
export function AddAdvanceScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { siteId, siteName, workerId } = route.params;
  const errorText = useFieldErrorText();
  const workers = useSiteWorkers(siteId);
  const addAdvance = useAddAdvance(siteId);

  const { control, handleSubmit, watch } = useForm<
    AddAdvanceInput,
    unknown,
    AddAdvanceValues
  >({
    resolver: zodResolver(addAdvanceSchema),
    defaultValues: emptyAdvance(workerId),
  });

  const submit = handleSubmit(values => {
    addAdvance.mutate(values, { onSuccess: () => navigation.goBack() });
  });

  const selectedWorker = workers.data?.find(worker => worker.id === watch('workerId'));
  const date = watch('date');
  const payday = date ? formatShortDate(paydayOf(weekStartOf(date)), i18n.language) : '';

  if (workers.isPending) {
    return <LoadingView />;
  }

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('labour.addAdvance')}
          subtitle={siteName}
          onBack={navigation.goBack}
        />
      }
      footer={
        <>
          {addAdvance.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('labour.advanceFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('labour.saveAdvance')}
            onPress={submit}
            loading={addAdvance.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <Controller
        control={control}
        name="workerId"
        render={({ field: { value, onChange }, fieldState }) => (
          <View style={styles.section}>
            <AppText variant="subheading" accessibilityRole="header">
              {t('labour.payTo')}
            </AppText>
            <Card style={styles.workers}>
              {(workers.data ?? []).map((worker, index) => {
                const selected = worker.id === value;
                return (
                  <Pressable
                    key={worker.id}
                    onPress={() => onChange(worker.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={worker.name}
                    style={[styles.workerRow, index > 0 && styles.divider]}
                  >
                    <Avatar name={worker.name} size={40} />
                    <View style={styles.flex}>
                      <AppText variant="bodyStrong">{worker.name}</AppText>
                      <AppText variant="caption" color="textSecondary">
                        {t('labour.workerMeta', {
                          skill: t(`skills.${worker.skill}`),
                          rate: `${formatRupees(worker.dailyRate)}${t('common.perDay')}`,
                        })}
                      </AppText>
                    </View>
                    <RadioMark selected={selected} />
                  </Pressable>
                );
              })}
            </Card>
            {fieldState.error ? (
              <AppText variant="caption" color="danger">
                {errorText(fieldState.error)}
              </AppText>
            ) : null}
          </View>
        )}
      />

      <FormSection title={t('labour.advanceDetails')}>
        <Controller
          control={control}
          name="amount"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('labour.amount')}
              prefix="₹"
              value={value}
              onChangeText={text => onChange(text.replace(/\D/g, ''))}
              onBlur={onBlur}
              keyboardType="number-pad"
              maxLength={6}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="date"
          render={({ field: { value, onChange }, fieldState }) => (
            <DatePickerField
              label={t('labour.date')}
              value={value}
              onChange={onChange}
              maxDate={toIsoDate(new Date())}
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>

      <FormSection title={t('labour.paidBy')}>
        <Controller
          control={control}
          name="method"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips} accessibilityRole="radiogroup">
              {PAYMENT_METHODS.map(method => (
                <Chip
                  key={method}
                  label={t(`labour.methods.${method}`)}
                  selected={value === method}
                  onPress={() => onChange(method)}
                />
              ))}
            </View>
          )}
        />
        <Controller
          control={control}
          name="note"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextField
              label={t('labour.note')}
              icon={NotebookPen}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('labour.notePlaceholder')}
              maxLength={120}
            />
          )}
        />
      </FormSection>

      {selectedWorker && payday ? (
        <AppText variant="caption" color="textSecondary">
          {t('labour.advanceHint', { name: selectedWorker.name, date: payday })}
        </AppText>
      ) : null}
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
  workers: {
    paddingVertical: spacing.xs,
  },
  workerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
