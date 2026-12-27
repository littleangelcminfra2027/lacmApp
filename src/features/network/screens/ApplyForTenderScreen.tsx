import { zodResolver } from '@hookform/resolvers/zod';
import { FileText } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  DatePickerField,
  DoneView,
  EmptyState,
  LoadingView,
  Screen,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';
import { formatShortDate, toIsoDate } from '@/utils/date';

import type { Tender } from '../api/types';
import { useSubmitTenderApplication } from '../hooks/useCompanyRequests';
import { useTenders } from '../hooks/useNetwork';
import {
  EMPTY_TENDER_APPLICATION,
  tenderApplicationSchema,
  type TenderApplicationInput,
  type TenderApplicationValues,
} from '../schemas/tenderApplicationSchema';
import { formatCrore } from '../utils/format';

type Props = RootStackScreenProps<'ApplyForTender'>;

/** "Apply" on a tender: a price for that tender and when work can start. */
export function ApplyForTenderScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { data: tenders, isPending, isError, refetch } = useTenders(null);

  if (isPending) {
    return <LoadingView />;
  }
  const tender = tenders?.find(item => item.id === route.params.tenderId);
  if (!tender) {
    return (
      <Screen edges={['bottom']} header={<AppHeader onBack={navigation.goBack} />}>
        <EmptyState
          icon={FileText}
          title={t(isError ? 'errors.generic' : 'network.tenderApply.notFound')}
          actionLabel={isError ? t('common.retry') : undefined}
          onAction={() => {
            void refetch();
          }}
        />
      </Screen>
    );
  }
  return <TenderApplicationForm tender={tender} onClose={navigation.goBack} />;
}

interface TenderApplicationFormProps {
  tender: Tender;
  onClose: () => void;
}

function TenderApplicationForm({ tender, onClose }: TenderApplicationFormProps) {
  const { t, i18n } = useTranslation();
  const errorText = useFieldErrorText();
  const submit = useSubmitTenderApplication();

  const { control, handleSubmit } = useForm<
    TenderApplicationInput,
    unknown,
    TenderApplicationValues
  >({
    resolver: zodResolver(tenderApplicationSchema),
    defaultValues: EMPTY_TENDER_APPLICATION,
  });

  const send = handleSubmit(values => submit.mutate({ ...values, tenderId: tender.id }));

  if (submit.isSuccess && submit.variables) {
    const sent = submit.variables;
    return (
      <DoneView
        title={t('network.apply.sentTitle')}
        body={t('network.apply.sentBody', { company: tender.companyName })}
        details={[
          { label: t(`network.tenders.types.${tender.type}`), value: tender.title },
          {
            label: t('network.tenderApply.price'),
            value: formatCrore(sent.priceCrore),
          },
          {
            label: t('network.apply.sentFrom'),
            value: formatShortDate(sent.availableFrom, i18n.language),
          },
        ]}
        primaryAction={{
          title: t('network.tenderApply.backToTenders'),
          onPress: onClose,
        }}
      />
    );
  }

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('network.tenderApply.title')}
          subtitle={tender.title}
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
            title={t('network.apply.send')}
            onPress={send}
            loading={submit.isPending}
          />
          <AppText variant="caption" color="textSecondary" align="center">
            {t('network.apply.replyHint')}
          </AppText>
        </>
      }
      contentStyle={styles.content}
    >
      <Card style={styles.tender}>
        <AppText variant="bodyStrong">{tender.title}</AppText>
        <AppText variant="caption" color="textSecondary">
          {`${tender.companyName} · ${tender.city}`}
        </AppText>
        <AppText variant="caption">
          {t('network.tenders.value', { value: formatCrore(tender.valueCrore) })}
        </AppText>
        <AppText variant="caption">
          {t('network.tenders.lastDate', {
            date: formatShortDate(tender.lastDate, i18n.language),
          })}
        </AppText>
      </Card>

      <FormSection title={t('network.tenderApply.offer')}>
        <Controller
          control={control}
          name="priceCrore"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('network.tenderApply.priceInCrore')}
              prefix="₹"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="decimal-pad"
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="availableFrom"
          render={({ field: { value, onChange }, fieldState }) => (
            <DatePickerField
              label={t('network.apply.availableFrom')}
              value={value}
              onChange={onChange}
              minDate={toIsoDate(new Date())}
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>

      <AppText variant="caption" color="textSecondary">
        {t('network.apply.direct', { company: tender.companyName })}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  tender: {
    gap: spacing.xs,
  },
});
