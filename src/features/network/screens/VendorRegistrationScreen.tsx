import { zodResolver } from '@hookform/resolvers/zod';
import {
  Briefcase,
  Building2,
  MapPin,
  Package,
  Truck,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  DoneView,
  EmptyState,
  LoadingView,
  NumberStepper,
  Screen,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';

import type { CompanySummary } from '../api/types';
import { OptionTile } from '../components/OptionTile';
import { FLEET_ITEMS, VENDOR_SUPPLIES, type VendorSupply } from '../constants/network';
import { useSubmitVendorRequest } from '../hooks/useCompanyRequests';
import { useCompany } from '../hooks/useNetwork';
import {
  EMPTY_VENDOR,
  vendorSchema,
  type VendorInput,
  type VendorValues,
} from '../schemas/vendorSchema';

type Props = RootStackScreenProps<'VendorRegistration'>;

const SUPPLY_ICONS: Record<VendorSupply, LucideIcon> = {
  machines: Truck,
  manpower: Users,
  material: Package,
  subcontract: Briefcase,
};

/** "Become a vendor" for one company (designs 45 and 76). */
export function VendorRegistrationScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { data, isPending } = useCompany(route.params.companyId);

  if (isPending) {
    return <LoadingView />;
  }
  if (!data) {
    return (
      <Screen edges={['bottom']} header={<AppHeader onBack={navigation.goBack} />}>
        <EmptyState icon={Building2} title={t('network.companyNotFound')} />
      </Screen>
    );
  }
  return <VendorForm company={data.company} onClose={navigation.goBack} />;
}

interface VendorFormProps {
  company: CompanySummary;
  onClose: () => void;
}

function VendorForm({ company, onClose }: VendorFormProps) {
  const { t } = useTranslation();
  const errorText = useFieldErrorText();
  const submit = useSubmitVendorRequest();

  const { control, handleSubmit, formState } = useForm<
    VendorInput,
    unknown,
    VendorValues
  >({
    resolver: zodResolver(vendorSchema),
    defaultValues: EMPTY_VENDOR,
  });
  const supplies = useWatch({ control, name: 'supplies' });

  const send = handleSubmit(values =>
    submit.mutate({ ...values, companyId: company.id }),
  );

  if (submit.isSuccess && submit.variables) {
    const sent = submit.variables;
    const fleet = FLEET_ITEMS.filter(item => sent.fleet[item] > 0)
      .map(item =>
        t('network.vendor.fleetCount', {
          count: sent.fleet[item],
          item: t(`network.vendor.fleetItems.${item}`),
        }),
      )
      .join(' · ');
    return (
      <DoneView
        title={t('network.vendor.sentTitle')}
        body={t('network.vendor.sentBody', { company: company.name })}
        details={[
          { label: t('network.vendor.sentCompany'), value: company.name },
          {
            label: t('network.vendor.sentSupplies'),
            value: sent.supplies
              .map(supply => t(`network.vendor.supplies.${supply}`))
              .join(', '),
          },
          ...(fleet ? [{ label: t('network.vendor.sentFleet'), value: fleet }] : []),
        ]}
        primaryAction={{ title: t('network.backToCompany'), onPress: onClose }}
      />
    );
  }

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('network.vendor.title')}
          subtitle={t('network.vendor.subtitle', { company: company.name })}
          onBack={onClose}
        />
      }
      footer={
        <>
          {submit.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('network.sendFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('network.vendor.send')}
            onPress={send}
            loading={submit.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <AppText variant="caption" color="textSecondary">
        {t('network.vendor.intro')}
      </AppText>

      <Controller
        control={control}
        name="supplies"
        render={({ field: { value, onChange }, fieldState }) => (
          <View style={styles.section}>
            <AppText variant="subheading" accessibilityRole="header">
              {t('network.vendor.whatDoYouSupply')}
            </AppText>
            <View style={styles.tiles}>
              {VENDOR_SUPPLIES.map(supply => {
                const selected = value.includes(supply);
                return (
                  <OptionTile
                    key={supply}
                    icon={SUPPLY_ICONS[supply]}
                    label={t(`network.vendor.supplies.${supply}`)}
                    selected={selected}
                    onPress={() =>
                      onChange(
                        selected
                          ? value.filter(item => item !== supply)
                          : [...value, supply],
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

      {supplies.includes('machines') ? (
        <FormSection title={t('network.vendor.yourFleet')}>
          {FLEET_ITEMS.map(item => (
            <View key={item} style={styles.fleetRow}>
              <View style={styles.flex}>
                <AppText variant="bodyStrong">
                  {t(`network.vendor.fleetItems.${item}`)}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {t(`network.vendor.fleetHints.${item}`)}
                </AppText>
              </View>
              <View style={styles.stepper}>
                <Controller
                  control={control}
                  name={`fleet.${item}`}
                  render={({ field: { value, onChange } }) => (
                    <NumberStepper
                      value={value}
                      onChange={onChange}
                      min={0}
                      max={999}
                      accessibilityLabel={t(`network.vendor.fleetItems.${item}`)}
                    />
                  )}
                />
              </View>
            </View>
          ))}
          {formState.errors.fleet?.message ? (
            <AppText variant="caption" color="danger">
              {errorText(formState.errors.fleet)}
            </AppText>
          ) : null}
        </FormSection>
      ) : null}

      <FormSection title={t('network.vendor.businessDetails')}>
        <Controller
          control={control}
          name="businessName"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('network.vendor.businessName')}
              icon={Briefcase}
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
          name="baseLocation"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('network.vendor.baseLocation')}
              icon={MapPin}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="workAreas"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('network.vendor.workAreas')}
              placeholder={t('network.vendor.workAreasPlaceholder')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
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
  flex: {
    flex: 1,
  },
  section: {
    gap: spacing.sm,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  fleetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepper: {
    width: 150,
  },
});
