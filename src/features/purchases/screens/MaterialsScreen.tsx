import { zodResolver } from '@hookform/resolvers/zod';
import { Box, MapPin, Send, Store } from 'lucide-react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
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
import { colors, spacing } from '@/theme';
import { addDays, toIsoDate } from '@/utils/date';

import { CategoryTiles } from '../components/CategoryTiles';
import {
  CATEGORY_UNITS,
  DELIVERY_WINDOW_DAYS,
  SUPPLIER_RADIUS_KM,
  type PurchaseCategory,
} from '../constants/purchases';
import { useRequestQuotes, useSuppliers } from '../hooks/usePurchases';
import {
  defaultUnit,
  emptyQuoteRequest,
  quoteRequestSchema,
  type QuoteRequestInput,
  type QuoteRequestValues,
} from '../schemas/quoteRequestSchema';

type Props = RootStackScreenProps<'Materials'>;

/** "Materials + quote request" (design screen 20): ask nearby shops for prices. */
export function MaterialsScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const site = route.params?.site;
  const errorText = useFieldErrorText();
  const send = useRequestQuotes();
  const today = toIsoDate(new Date());

  const { control, handleSubmit, setValue } = useForm<
    QuoteRequestInput,
    unknown,
    QuoteRequestValues
  >({
    resolver: zodResolver(quoteRequestSchema),
    defaultValues: emptyQuoteRequest(
      route.params?.category ?? 'cement',
      site ? `${site.name}, ${site.address}` : '',
    ),
  });
  const category = useWatch({ control, name: 'category' });
  const suppliers = useSuppliers(category);
  const shopCount = suppliers.data?.length ?? 0;
  const categoryName = t(`products.${category}`);

  const changeCategory = (next: PurchaseCategory) => {
    setValue('category', next);
    setValue('unit', defaultUnit(next));
  };

  const submit = handleSubmit(values =>
    send.mutate(
      { values, site: site ? { id: site.id, name: site.name } : null },
      {
        onSuccess: request =>
          navigation.replace('CompareQuotes', { requestId: request.id }),
      },
    ),
  );

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={<AppHeader title={t('purchases.title')} onBack={navigation.goBack} />}
      footer={
        <>
          {send.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('purchases.requestFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('purchases.askShops', { count: shopCount })}
            onPress={submit}
            icon={Send}
            loading={send.isPending}
            disabled={shopCount === 0}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <View style={styles.section}>
        <AppText variant="subheading" accessibilityRole="header">
          {t('purchases.browse')}
        </AppText>
        <CategoryTiles value={category} onChange={changeCategory} />
      </View>

      <FormSection title={t('purchases.requestTitle')}>
        <Controller
          control={control}
          name="item"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('purchases.item')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              icon={Box}
              placeholder={t(`purchases.itemPlaceholders.${category}`)}
              maxLength={80}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <View style={styles.row}>
          <View style={styles.flex}>
            <Controller
              control={control}
              name="quantity"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <TextField
                  label={t('purchases.quantity')}
                  value={value}
                  onChangeText={text => onChange(text.replace(/[^\d.]/g, ''))}
                  onBlur={onBlur}
                  keyboardType="decimal-pad"
                  maxLength={9}
                  error={errorText(fieldState.error)}
                />
              )}
            />
          </View>
          <View style={styles.flex}>
            <Controller
              control={control}
              name="deliverBy"
              render={({ field: { value, onChange }, fieldState }) => (
                <DatePickerField
                  label={t('purchases.deliverBy')}
                  value={value}
                  onChange={onChange}
                  minDate={addDays(today, 1)}
                  maxDate={addDays(today, DELIVERY_WINDOW_DAYS)}
                  error={errorText(fieldState.error)}
                />
              )}
            />
          </View>
        </View>

        <Controller
          control={control}
          name="unit"
          render={({ field: { value, onChange } }) => (
            <View style={styles.units}>
              <AppText variant="label" color="textSecondary">
                {t('purchases.unit')}
              </AppText>
              <View style={styles.chips}>
                {CATEGORY_UNITS[category].map(unit => (
                  <Chip
                    key={unit}
                    label={t(`materials.units.${unit}`)}
                    selected={unit === value}
                    onPress={() => onChange(unit)}
                  />
                ))}
              </View>
            </View>
          )}
        />

        <Controller
          control={control}
          name="deliverTo"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('purchases.deliverTo')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              icon={MapPin}
              placeholder={t('purchases.deliverToPlaceholder')}
              maxLength={200}
              error={errorText(fieldState.error)}
            />
          )}
        />

        <View style={styles.hint}>
          <Store size={16} color={colors.textMuted} />
          <AppText variant="caption" color="textSecondary" style={styles.flex}>
            {shopCount > 0
              ? t('purchases.shopsNearby', {
                  count: shopCount,
                  km: SUPPLIER_RADIUS_KM,
                  category: categoryName,
                })
              : t('purchases.noShopsNearby', {
                  km: SUPPLIER_RADIUS_KM,
                  category: categoryName,
                })}
          </AppText>
        </View>
      </FormSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  units: {
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
