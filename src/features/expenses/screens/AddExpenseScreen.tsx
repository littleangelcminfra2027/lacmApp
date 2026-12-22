import { zodResolver } from '@hookform/resolvers/zod';
import { UserRound } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Chip,
  DatePickerField,
  Screen,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';
import { toIsoDate } from '@/utils/date';

import { EXPENSE_TYPES, PAYMENT_METHODS } from '../constants/expenses';
import { useAddExpense } from '../hooks/useExpenses';
import {
  addExpenseSchema,
  emptyExpense,
  type AddExpenseInput,
  type AddExpenseValues,
} from '../schemas/addExpenseSchema';

type Props = RootStackScreenProps<'AddExpense'>;

/** "Add expense" (design screen 63). */
export function AddExpenseScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { siteId, siteName } = route.params;
  const errorText = useFieldErrorText();
  const addExpense = useAddExpense(siteId);

  const { control, handleSubmit } = useForm<AddExpenseInput, unknown, AddExpenseValues>({
    resolver: zodResolver(addExpenseSchema),
    defaultValues: emptyExpense(),
  });

  const submit = handleSubmit(values => {
    addExpense.mutate(values, { onSuccess: () => navigation.goBack() });
  });

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('expenses.add')}
          subtitle={siteName}
          onBack={navigation.goBack}
        />
      }
      footer={
        <>
          {addExpense.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('expenses.saveFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('expenses.save')}
            onPress={submit}
            loading={addExpense.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <FormSection title={t('expenses.typeTitle')}>
        <Controller
          control={control}
          name="type"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips} accessibilityRole="radiogroup">
              {EXPENSE_TYPES.map(type => (
                <Chip
                  key={type}
                  label={t(`expenses.types.${type}`)}
                  selected={value === type}
                  onPress={() => onChange(type)}
                />
              ))}
            </View>
          )}
        />
        <AppText variant="caption" color="textSecondary">
          {t('expenses.materialHint')}
        </AppText>
      </FormSection>

      <FormSection title={t('expenses.detailsTitle')}>
        <Controller
          control={control}
          name="amount"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('expenses.amount')}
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
        <Controller
          control={control}
          name="paidTo"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('expenses.paidTo')}
              icon={UserRound}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('expenses.paidToPlaceholder')}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="date"
          render={({ field: { value, onChange }, fieldState }) => (
            <DatePickerField
              label={t('expenses.date')}
              value={value}
              onChange={onChange}
              maxDate={toIsoDate(new Date())}
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>

      <FormSection title={t('expenses.paidBy')}>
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
