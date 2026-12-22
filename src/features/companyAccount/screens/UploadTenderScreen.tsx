import { zodResolver } from '@hookform/resolvers/zod';
import { FileText } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Chip,
  DatePickerField,
  DoneView,
  EmptyState,
  LoadingView,
  Screen,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import {
  formatCrore,
  TENDER_AUDIENCES,
  TENDER_TYPES,
  useCompany,
  usePublishTender,
  type Project,
} from '@/features/network';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';
import { formatShortDate, toIsoDate } from '@/utils/date';

import {
  EMPTY_TENDER,
  uploadTenderSchema,
  type UploadTenderInput,
  type UploadTenderValues,
} from '../schemas/uploadTenderSchema';

type Props = RootStackScreenProps<'UploadTender'>;

/** Publishing a tender, work order, subcontract or BOQ (designs 65 and 80). */
export function UploadTenderScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { data: detail, isPending } = useCompany(route.params.companyId);

  if (isPending) {
    return <LoadingView />;
  }
  if (!detail || detail.projects.length === 0) {
    return (
      <Screen edges={['bottom']} header={<AppHeader onBack={navigation.goBack} />}>
        <EmptyState icon={FileText} title={t('postRequirement.noProjects')} />
      </Screen>
    );
  }
  return (
    <TenderForm
      projects={detail.projects}
      onBack={navigation.goBack}
      onSeeTenders={() => navigation.navigate('Tenders')}
      onGoToDashboard={() => navigation.navigate('Main', { screen: 'Home' })}
    />
  );
}

interface TenderFormProps {
  projects: readonly Project[];
  onBack: () => void;
  onSeeTenders: () => void;
  onGoToDashboard: () => void;
}

function TenderForm({
  projects,
  onBack,
  onSeeTenders,
  onGoToDashboard,
}: TenderFormProps) {
  const { t, i18n } = useTranslation();
  const errorText = useFieldErrorText();
  const publish = usePublishTender();
  const [published, setPublished] = useState<UploadTenderValues | null>(null);

  const { control, handleSubmit } = useForm<
    UploadTenderInput,
    unknown,
    UploadTenderValues
  >({
    resolver: zodResolver(uploadTenderSchema),
    defaultValues: EMPTY_TENDER,
  });

  const send = handleSubmit(values =>
    publish.mutate(values, { onSuccess: () => setPublished(values) }),
  );

  if (published) {
    const lastDate = formatShortDate(published.lastDate, i18n.language);
    return (
      <DoneView
        title={t('uploadTender.publishedTitle')}
        body={t('uploadTender.publishedBody', { date: lastDate })}
        details={[
          { label: t(`network.tenders.types.${published.type}`), value: published.title },
          { label: t('uploadTender.value'), value: formatCrore(published.valueCrore) },
          { label: t('uploadTender.lastDate'), value: lastDate },
        ]}
        primaryAction={{ title: t('uploadTender.seeAll'), onPress: onSeeTenders }}
        secondaryAction={{
          title: t('postRequirement.goToDashboard'),
          onPress: onGoToDashboard,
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
          title={t('uploadTender.title')}
          subtitle={t('uploadTender.subtitle')}
          onBack={onBack}
        />
      }
      footer={
        <>
          {publish.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('uploadTender.publishFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('uploadTender.publish')}
            onPress={send}
            loading={publish.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <Controller
        control={control}
        name="type"
        render={({ field: { value, onChange } }) => (
          <View style={styles.section}>
            <AppText variant="subheading" accessibilityRole="header">
              {t('uploadTender.type')}
            </AppText>
            <View style={styles.chips}>
              {TENDER_TYPES.map(type => (
                <Chip
                  key={type}
                  label={t(`network.tenders.types.${type}`)}
                  selected={value === type}
                  onPress={() => onChange(type)}
                />
              ))}
            </View>
          </View>
        )}
      />

      <FormSection title={t('uploadTender.details')}>
        <Controller
          control={control}
          name="title"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('uploadTender.tenderTitle')}
              placeholder={t('uploadTender.titlePlaceholder')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="projectId"
          render={({ field: { value, onChange }, fieldState }) => (
            <View style={styles.section}>
              <AppText variant="label">{t('postRequirement.project')}</AppText>
              <View style={styles.chips}>
                {projects.map(project => (
                  <Chip
                    key={project.id}
                    label={project.name}
                    selected={value === project.id}
                    onPress={() => onChange(project.id)}
                  />
                ))}
              </View>
              {fieldState.error ? (
                <AppText variant="caption" color="danger">
                  {errorText(fieldState.error)}
                </AppText>
              ) : null}
            </View>
          )}
        />
        <View style={styles.row}>
          <Controller
            control={control}
            name="valueCrore"
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <View style={styles.flex}>
                <TextField
                  label={t('uploadTender.valueInCrore')}
                  prefix="₹"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="decimal-pad"
                  error={errorText(fieldState.error)}
                />
              </View>
            )}
          />
          <Controller
            control={control}
            name="lastDate"
            render={({ field: { value, onChange }, fieldState }) => (
              <View style={styles.flex}>
                <DatePickerField
                  label={t('uploadTender.lastDate')}
                  value={value}
                  onChange={onChange}
                  minDate={toIsoDate(new Date())}
                  error={errorText(fieldState.error)}
                />
              </View>
            )}
          />
        </View>
      </FormSection>

      <Controller
        control={control}
        name="audience"
        render={({ field: { value, onChange } }) => (
          <View style={styles.section}>
            <AppText variant="subheading" accessibilityRole="header">
              {t('uploadTender.whoCanSee')}
            </AppText>
            <View style={styles.chips}>
              {TENDER_AUDIENCES.map(audience => (
                <Chip
                  key={audience}
                  label={t(`uploadTender.audiences.${audience}`)}
                  selected={value === audience}
                  onPress={() => onChange(audience)}
                />
              ))}
            </View>
          </View>
        )}
      />
      <AppText variant="caption" color="textSecondary">
        {t('uploadTender.filesLater')}
      </AppText>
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
