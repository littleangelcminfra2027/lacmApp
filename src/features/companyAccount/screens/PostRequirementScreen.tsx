import { zodResolver } from '@hookform/resolvers/zod';
import { BellRing, ClipboardCheck } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  Chip,
  DatePickerField,
  DoneView,
  EmptyState,
  LoadingView,
  NumberStepper,
  Screen,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import { useCompany, usePostProjectNeeds, type Project } from '@/features/network';
import type { MainTabScreenProps } from '@/navigation/types';
import { colors, radius, spacing } from '@/theme';
import { formatShortDate, toIsoDate } from '@/utils/date';

import {
  ALERT_RADIUS_KM,
  DAY_RATE_LINES,
  MAX_DURATION_MONTHS,
  MAX_LINE_QUANTITY,
  PAYMENT_TERMS_DAYS,
  REQUIREMENT_LINE_NEEDS,
  REQUIREMENT_LINES,
} from '../constants/companyAccount';
import { useCompanyDashboard } from '../hooks/useCompanyDashboard';
import { CompanyAccountNotice } from '../components/CompanyAccountNotice';
import { useRequirementText } from '../hooks/useRequirementText';
import {
  EMPTY_REQUIREMENT,
  postRequirementSchema,
  type PostRequirementInput,
  type PostRequirementValues,
} from '../schemas/postRequirementSchema';

type Props = MainTabScreenProps<'PostJob'>;

/** The company's "Post need" tab (designs 47 and 75). */
export function PostRequirementScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { data: dashboard, isPending } = useCompanyDashboard();
  const companyId =
    dashboard?.account.status === 'approved' ? dashboard.account.companyId : null;
  const { data: detail, isPending: projectsPending } = useCompany(companyId ?? '');

  const header = (
    <AppHeader
      title={t('postRequirement.title')}
      subtitle={t('postRequirement.subtitle')}
    />
  );

  if (isPending || (companyId && projectsPending)) {
    return <LoadingView />;
  }
  if (!companyId || !detail || detail.projects.length === 0) {
    return (
      <Screen edges={[]} header={header}>
        {companyId ? (
          <EmptyState icon={ClipboardCheck} title={t('postRequirement.noProjects')} />
        ) : (
          <CompanyAccountNotice />
        )}
      </Screen>
    );
  }
  return (
    <RequirementForm
      header={header}
      projects={detail.projects}
      onGoToDashboard={() => navigation.navigate('Home')}
    />
  );
}

interface RequirementFormProps {
  header: ReactNode;
  projects: readonly Project[];
  onGoToDashboard: () => void;
}

function RequirementForm({ header, projects, onGoToDashboard }: RequirementFormProps) {
  const { t, i18n } = useTranslation();
  const errorText = useFieldErrorText();
  const text = useRequirementText();
  const post = usePostProjectNeeds();
  const [posted, setPosted] = useState<PostRequirementValues | null>(null);

  const { control, handleSubmit, reset, setValue, getValues, formState } = useForm<
    PostRequirementInput,
    unknown,
    PostRequirementValues
  >({
    resolver: zodResolver(postRequirementSchema),
    defaultValues: EMPTY_REQUIREMENT,
  });
  const quantities = useWatch({ control, name: 'quantities' });
  const paysByDay = DAY_RATE_LINES.some(line => quantities[line] > 0);

  const pickProject = (project: Project, onChange: (id: string) => void) => {
    onChange(project.id);
    if (getValues('siteLocation').trim() === '') {
      setValue('siteLocation', project.city);
    }
  };

  const send = handleSubmit(values =>
    post.mutate(
      { projectId: values.projectId, needs: text.needsOf(values) },
      { onSuccess: () => setPosted(values) },
    ),
  );

  const startOver = () => {
    setPosted(null);
    post.reset();
    reset(EMPTY_REQUIREMENT);
  };

  if (posted) {
    const values = posted;
    const project = projects.find(item => item.id === values.projectId);
    const people = text.peopleOf(values);
    const vehicles = text.vehiclesOf(values);
    return (
      <DoneView
        title={t('postRequirement.postedTitle')}
        body={t('postRequirement.postedBody', { km: ALERT_RADIUS_KM })}
        details={[
          { label: t('postRequirement.project'), value: project?.name ?? '' },
          ...(people ? [{ label: t('postRequirement.people'), value: people }] : []),
          ...(vehicles
            ? [{ label: t('postRequirement.vehicles'), value: vehicles }]
            : []),
          {
            label: t('postRequirement.starts'),
            value: formatShortDate(values.startsOn, i18n.language),
          },
        ]}
        primaryAction={{
          title: t('postRequirement.goToDashboard'),
          onPress: () => {
            startOver();
            onGoToDashboard();
          },
        }}
        secondaryAction={{ title: t('postRequirement.postAnother'), onPress: startOver }}
      />
    );
  }

  const quantitiesError =
    formState.errors.quantities?.root ?? formState.errors.quantities;

  return (
    <Screen
      scroll
      edges={[]}
      header={header}
      footer={
        <>
          {post.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('postRequirement.postFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('postRequirement.post')}
            icon={BellRing}
            onPress={send}
            loading={post.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <FormSection title={t('postRequirement.whereTitle')}>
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
                    onPress={() => pickProject(project, onChange)}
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
        <Controller
          control={control}
          name="siteLocation"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('postRequirement.siteLocation')}
              placeholder={t('postRequirement.siteLocationPlaceholder')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>

      <FormSection title={t('postRequirement.howMany')}>
        {REQUIREMENT_LINES.map(line => (
          <View key={line} style={styles.lineRow}>
            <View style={styles.flex}>
              <AppText variant="bodyStrong">
                {t(`postRequirement.lines.${line}.title`)}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                {t(`postRequirement.units.${REQUIREMENT_LINE_NEEDS[line].unit}`)}
              </AppText>
            </View>
            <View style={styles.stepper}>
              <Controller
                control={control}
                name={`quantities.${line}`}
                render={({ field: { value, onChange } }) => (
                  <NumberStepper
                    value={value}
                    onChange={onChange}
                    min={0}
                    max={MAX_LINE_QUANTITY}
                    accessibilityLabel={t('postRequirement.howManyOf', {
                      line: t(`postRequirement.lines.${line}.title`),
                    })}
                  />
                )}
              />
            </View>
          </View>
        ))}
        {quantitiesError?.message ? (
          <AppText variant="caption" color="danger">
            {errorText(quantitiesError)}
          </AppText>
        ) : null}
      </FormSection>

      <FormSection title={t('postRequirement.durationAndBudget')}>
        <Controller
          control={control}
          name="startsOn"
          render={({ field: { value, onChange }, fieldState }) => (
            <DatePickerField
              label={t('postRequirement.startDate')}
              value={value}
              onChange={onChange}
              minDate={toIsoDate(new Date())}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <View style={styles.lineRow}>
          <AppText variant="label" style={styles.flex}>
            {t('postRequirement.duration')}
          </AppText>
          <View style={styles.wideStepper}>
            <Controller
              control={control}
              name="durationMonths"
              render={({ field: { value, onChange } }) => (
                <NumberStepper
                  value={value}
                  onChange={onChange}
                  min={1}
                  max={MAX_DURATION_MONTHS}
                  formatValue={months => t('postRequirement.months', { count: months })}
                  accessibilityLabel={t('postRequirement.duration')}
                />
              )}
            />
          </View>
        </View>
        {paysByDay ? (
          <View style={styles.rateRow}>
            <Controller
              control={control}
              name="rateMin"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <View style={styles.flex}>
                  <TextField
                    label={t('postRequirement.rateFrom')}
                    prefix="₹"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="number-pad"
                    error={errorText(fieldState.error)}
                  />
                </View>
              )}
            />
            <Controller
              control={control}
              name="rateMax"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <View style={styles.flex}>
                  <TextField
                    label={t('postRequirement.rateTo')}
                    prefix="₹"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="number-pad"
                    error={errorText(fieldState.error)}
                  />
                </View>
              )}
            />
          </View>
        ) : null}
        <Controller
          control={control}
          name="paymentDays"
          render={({ field: { value, onChange } }) => (
            <View style={styles.section}>
              <AppText variant="label">{t('postRequirement.paymentTerms')}</AppText>
              <View style={styles.chips}>
                {PAYMENT_TERMS_DAYS.map(days => (
                  <Chip
                    key={days}
                    label={t('postRequirement.days', { count: days })}
                    selected={value === days}
                    onPress={() => onChange(days)}
                  />
                ))}
              </View>
            </View>
          )}
        />
      </FormSection>

      <Card style={styles.alert}>
        <BellRing size={18} color={colors.accentDark} />
        <AppText variant="caption" style={styles.flex}>
          {t('postRequirement.alertHint', { km: ALERT_RADIUS_KM })}
        </AppText>
      </Card>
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepper: {
    width: 150,
  },
  /** Fits a value with a word, e.g. "3 months". */
  wideStepper: {
    width: 190,
  },
  rateRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
  },
});
