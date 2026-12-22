import { MapPin } from 'lucide-react-native';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { StyleSheet, View, type TextInputProps } from 'react-native';
import { useTranslation } from 'react-i18next';

import { TextField } from '@/components';
import { spacing } from '@/theme';

import type { AddressFieldName } from './addressSchema';
import { FormSection } from './FormSection';
import { useFieldErrorText } from './useFieldErrorText';

export interface AddressFieldsProps<T extends FieldValues, TOutput extends FieldValues> {
  /** The form's control; TOutput is the schema's output type after transforms. */
  control: Control<T, unknown, TOutput>;
  /** Section title. Defaults to "Location". */
  title?: string;
}

interface FieldConfig {
  name: AddressFieldName;
  labelKey:
    | 'forms.addressLabel'
    | 'forms.cityLabel'
    | 'forms.pincodeLabel'
    | 'forms.districtLabel'
    | 'forms.stateLabel';
  inputProps?: TextInputProps;
  digitsOnly?: boolean;
}

const PAIRED_FIELDS: readonly [FieldConfig, FieldConfig][] = [
  [
    {
      name: 'city',
      labelKey: 'forms.cityLabel',
      inputProps: { textContentType: 'addressCity' },
    },
    {
      name: 'pincode',
      labelKey: 'forms.pincodeLabel',
      inputProps: {
        keyboardType: 'number-pad',
        maxLength: 6,
        textContentType: 'postalCode',
      },
      digitsOnly: true,
    },
  ],
  [
    { name: 'district', labelKey: 'forms.districtLabel' },
    {
      name: 'state',
      labelKey: 'forms.stateLabel',
      inputProps: { textContentType: 'addressState' },
    },
  ],
];

/**
 * Address, city, pincode, district and state for any form whose schema
 * includes `addressShape`.
 */
export function AddressFields<T extends FieldValues, TOutput extends FieldValues = T>({
  control,
  title,
}: AddressFieldsProps<T, TOutput>) {
  const { t } = useTranslation();
  const errorText = useFieldErrorText();

  const renderField = ({ name, labelKey, inputProps, digitsOnly }: FieldConfig) => (
    <Controller
      control={control}
      name={name as Path<T>}
      render={({ field: { value, onChange, onBlur }, fieldState }) => (
        <TextField
          label={t(labelKey)}
          value={value}
          onChangeText={text => onChange(digitsOnly ? text.replace(/\D/g, '') : text)}
          onBlur={onBlur}
          error={errorText(fieldState.error)}
          {...inputProps}
        />
      )}
    />
  );

  return (
    <FormSection title={title ?? t('forms.locationTitle')}>
      <Controller
        control={control}
        name={'address' as Path<T>}
        render={({ field: { value, onChange, onBlur }, fieldState }) => (
          <TextField
            label={t('forms.addressLabel')}
            icon={MapPin}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={t('forms.addressPlaceholder')}
            textContentType="fullStreetAddress"
            error={errorText(fieldState.error)}
          />
        )}
      />
      {PAIRED_FIELDS.map(([left, right]) => (
        <View key={left.name} style={styles.row}>
          <View style={styles.flex}>{renderField(left)}</View>
          <View style={styles.flex}>{renderField(right)}</View>
        </View>
      ))}
    </FormSection>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
});
