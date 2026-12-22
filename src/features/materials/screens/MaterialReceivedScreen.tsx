import { zodResolver } from '@hookform/resolvers/zod';
import { Package, UserRound } from 'lucide-react-native';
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
import { formatRupees } from '@/utils/format';

import { DEFAULT_UNITS, MATERIAL_UNITS, SITE_MATERIALS } from '../constants/materials';
import { useAddMaterialReceipt } from '../hooks/useMaterials';
import {
  emptyMaterialReceipt,
  materialReceiptSchema,
  type MaterialReceiptInput,
  type MaterialReceiptValues,
} from '../schemas/materialReceiptSchema';

type Props = RootStackScreenProps<'MaterialReceived'>;

/** "Material received" (design screen 62): log a delivery to the site. */
export function MaterialReceivedScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { siteId, siteName } = route.params;
  const errorText = useFieldErrorText();
  const addReceipt = useAddMaterialReceipt(siteId);

  const { control, handleSubmit, setValue, watch } = useForm<
    MaterialReceiptInput,
    unknown,
    MaterialReceiptValues
  >({
    resolver: zodResolver(materialReceiptSchema),
    defaultValues: emptyMaterialReceipt(),
  });

  const submit = handleSubmit(values => {
    addReceipt.mutate(values, { onSuccess: () => navigation.goBack() });
  });

  const [quantity, rate, unit] = watch(['quantity', 'rate', 'unit']);
  const total = Number(quantity) * Number(rate);

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('materials.addReceivedTitle')}
          subtitle={siteName}
          onBack={navigation.goBack}
        />
      }
      footer={
        <>
          {addReceipt.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('materials.saveFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('materials.save')}
            onPress={submit}
            loading={addReceipt.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <FormSection title={t('materials.materialTitle')}>
        <Controller
          control={control}
          name="material"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips} accessibilityRole="radiogroup">
              {SITE_MATERIALS.map(material => (
                <Chip
                  key={material}
                  label={t(`materials.types.${material}`)}
                  selected={value === material}
                  onPress={() => {
                    onChange(material);
                    // Most deliveries of a material come in its usual unit.
                    setValue('unit', DEFAULT_UNITS[material]);
                  }}
                />
              ))}
            </View>
          )}
        />
      </FormSection>

      <FormSection title={t('materials.deliveryTitle')}>
        <Controller
          control={control}
          name="quantity"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('materials.quantity')}
              value={value}
              onChangeText={text => onChange(text.replace(/[^\d.]/g, ''))}
              onBlur={onBlur}
              keyboardType="decimal-pad"
              maxLength={10}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <AppText variant="label" color="textSecondary">
          {t('materials.unit')}
        </AppText>
        <Controller
          control={control}
          name="unit"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips} accessibilityRole="radiogroup">
              {MATERIAL_UNITS.map(option => (
                <Chip
                  key={option}
                  label={t(`materials.units.${option}`)}
                  selected={value === option}
                  onPress={() => onChange(option)}
                />
              ))}
            </View>
          )}
        />
        <Controller
          control={control}
          name="supplier"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('materials.supplier')}
              icon={Package}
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
          name="rate"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('materials.ratePer', { unit: t(`materials.unitOne.${unit}`) })}
              prefix="₹"
              value={value}
              onChangeText={text => onChange(text.replace(/\D/g, ''))}
              onBlur={onBlur}
              keyboardType="number-pad"
              maxLength={7}
              error={errorText(fieldState.error)}
            />
          )}
        />
        {total > 0 ? (
          <AppText variant="label" color="primary">
            {t('materials.total', { amount: formatRupees(Math.round(total)) })}
          </AppText>
        ) : null}
        <Controller
          control={control}
          name="receivedBy"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextField
              label={t('materials.receivedBy')}
              icon={UserRound}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('materials.receivedByPlaceholder')}
              autoCapitalize="words"
            />
          )}
        />
        <Controller
          control={control}
          name="date"
          render={({ field: { value, onChange }, fieldState }) => (
            <DatePickerField
              label={t('materials.date')}
              value={value}
              onChange={onChange}
              maxDate={toIsoDate(new Date())}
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
});
