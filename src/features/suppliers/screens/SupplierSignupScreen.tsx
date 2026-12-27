import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, Store, UserRound } from 'lucide-react-native';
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
import { spacing } from '@/theme';
import { formatHour, formatWeekday } from '@/utils/format';

import {
  DELIVERY_RADIUS_OPTIONS_KM,
  SUPPLIER_PRODUCTS,
  WEEK_DAYS,
} from '../constants/products';
import { useSaveSupplierShop } from '../hooks/useSaveSupplierShop';
import {
  EMPTY_SUPPLIER_SHOP,
  supplierShopSchema,
  type SupplierShopInput,
  type SupplierShopValues,
} from '../schemas/supplierShopSchema';

const LAST_HOUR = 23;

/** Adds the item if missing, removes it if present. */
function toggle<T>(list: readonly T[], item: T): T[] {
  return list.includes(item) ? list.filter(entry => entry !== item) : [...list, item];
}

/** "Register your shop" (design screen 10), shown after picking the supplier role. */
export function SupplierSignupScreen() {
  const { t, i18n } = useTranslation();
  const user = useSessionStore(state => state.user);
  const clearRole = useSessionStore(state => state.clearRole);
  useBackHandler(clearRole);
  const saveShop = useSaveSupplierShop();
  const errorText = useFieldErrorText();

  const { control, handleSubmit, watch } = useForm<
    SupplierShopInput,
    unknown,
    SupplierShopValues
  >({
    resolver: zodResolver(supplierShopSchema),
    defaultValues: EMPTY_SUPPLIER_SHOP,
  });

  const submit = handleSubmit(shop => {
    if (user) {
      // On success the session store changes and the navigator moves to Home by itself.
      saveShop.mutate({ user, shop });
    }
  });

  const productCount = watch('products').length;
  const hourText = (hour: number) => formatHour(hour, i18n.language);

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('supplierSignup.title')}
          subtitle={t('role.supplier.name')}
          onBack={clearRole}
        />
      }
      footer={
        <>
          {saveShop.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('supplierSignup.saveFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('supplierSignup.save')}
            onPress={submit}
            loading={saveShop.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <Card style={styles.card}>
        <Controller
          control={control}
          name="shopName"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('supplierSignup.shopName')}
              icon={Store}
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
          name="ownerName"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('supplierSignup.ownerName')}
              icon={UserRound}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="words"
              textContentType="name"
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="gstNumber"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('supplierSignup.gstNumber')}
              icon={FileText}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('machineSignup.optional')}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={15}
              error={errorText(fieldState.error)}
            />
          )}
        />
      </Card>

      <Controller
        control={control}
        name="products"
        render={({ field: { value, onChange }, fieldState }) => (
          <FormSection
            title={t('supplierSignup.productsTitle')}
            hint={t('supplierSignup.productsCount', { count: productCount })}
          >
            <View style={styles.chips}>
              {SUPPLIER_PRODUCTS.map(product => (
                <Chip
                  key={product}
                  label={t(`products.${product}`)}
                  selected={value.includes(product)}
                  onPress={() => onChange(toggle(value, product))}
                />
              ))}
            </View>
            {fieldState.error ? (
              <AppText variant="caption" color="danger">
                {errorText(fieldState.error as FieldError)}
              </AppText>
            ) : null}
          </FormSection>
        )}
      />

      <FormSection title={t('supplierSignup.deliveryTitle')}>
        <AppText variant="label" color="textSecondary">
          {t('supplierSignup.deliveryLabel')}
        </AppText>
        <Controller
          control={control}
          name="deliveryRadiusKm"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips} accessibilityRole="radiogroup">
              {DELIVERY_RADIUS_OPTIONS_KM.map(km => (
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

      <FormSection title={t('supplierSignup.hoursTitle')}>
        <Controller
          control={control}
          name="openDays"
          render={({ field: { value, onChange }, fieldState }) => (
            <>
              <View style={styles.chips}>
                {WEEK_DAYS.map(day => (
                  <Chip
                    key={day}
                    label={formatWeekday(day, i18n.language)}
                    selected={value.includes(day)}
                    onPress={() => onChange(toggle(value, day))}
                  />
                ))}
              </View>
              {fieldState.error ? (
                <AppText variant="caption" color="danger">
                  {errorText(fieldState.error as FieldError)}
                </AppText>
              ) : null}
            </>
          )}
        />
        <View style={styles.row}>
          <View style={styles.flex}>
            <AppText variant="label" color="textSecondary" style={styles.label}>
              {t('supplierSignup.opensAt')}
            </AppText>
            <Controller
              control={control}
              name="opensAtHour"
              render={({ field: { value, onChange } }) => (
                <NumberStepper
                  value={value}
                  onChange={onChange}
                  max={LAST_HOUR}
                  formatValue={hourText}
                  accessibilityLabel={t('supplierSignup.opensAt')}
                />
              )}
            />
          </View>
          <View style={styles.flex}>
            <AppText variant="label" color="textSecondary" style={styles.label}>
              {t('supplierSignup.closesAt')}
            </AppText>
            <Controller
              control={control}
              name="closesAtHour"
              render={({ field: { value, onChange }, fieldState }) => (
                <>
                  <NumberStepper
                    value={value}
                    onChange={onChange}
                    max={LAST_HOUR}
                    formatValue={hourText}
                    accessibilityLabel={t('supplierSignup.closesAt')}
                  />
                  {fieldState.error ? (
                    <AppText variant="caption" color="danger">
                      {errorText(fieldState.error)}
                    </AppText>
                  ) : null}
                </>
              )}
            />
          </View>
        </View>
      </FormSection>

      <AddressFields control={control} title={t('supplierSignup.locationTitle')} />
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
});
