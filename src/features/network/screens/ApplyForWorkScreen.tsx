import { zodResolver } from '@hookform/resolvers/zod';
import {
  Briefcase,
  Map as MapIcon,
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
  Card,
  DatePickerField,
  DoneView,
  EmptyState,
  LoadingView,
  NumberStepper,
  Screen,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSessionStore } from '@/store/sessionStore';
import { spacing } from '@/theme';
import type { UserRole } from '@/types/user';
import { formatShortDate, toIsoDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import type { Project } from '../api/types';
import { OptionTile } from '../components/OptionTile';
import {
  APPLICANT_ROLES,
  ROLE_NEED_KINDS,
  type ApplicantRole,
} from '../constants/network';
import { useSubmitWorkApplication } from '../hooks/useCompanyRequests';
import { useProject } from '../hooks/useNetwork';
import {
  applicationSchema,
  type ApplicationInput,
  type ApplicationValues,
} from '../schemas/applicationSchema';

type Props = RootStackScreenProps<'ApplyForWork'>;

const ROLE_ICONS: Record<ApplicantRole, LucideIcon> = {
  machineOwner: Truck,
  contractor: Briefcase,
  manpower: Users,
  supplier: Package,
};

/** The applicant role that fits the signed-in user's app role best. */
function defaultRole(role: UserRole | null): ApplicantRole {
  switch (role) {
    case 'machine_owner':
      return 'machineOwner';
    case 'worker':
      return 'manpower';
    case 'supplier':
      return 'supplier';
    default:
      return 'contractor';
  }
}

/** "Apply for work" on a project, straight to the company (designs 40 and 74). */
export function ApplyForWorkScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { data: project, isPending } = useProject(route.params.projectId);

  if (isPending) {
    return <LoadingView />;
  }
  if (!project) {
    return (
      <Screen edges={['bottom']} header={<AppHeader onBack={navigation.goBack} />}>
        <EmptyState icon={MapIcon} title={t('network.projectNotFound')} />
      </Screen>
    );
  }
  return <ApplicationForm project={project} onClose={navigation.goBack} />;
}

interface ApplicationFormProps {
  project: Project;
  onClose: () => void;
}

function ApplicationForm({ project, onClose }: ApplicationFormProps) {
  const { t, i18n } = useTranslation();
  const errorText = useFieldErrorText();
  const appRole = useSessionStore(state => state.role);
  const submit = useSubmitWorkApplication();

  const { control, handleSubmit, formState } = useForm<
    ApplicationInput,
    unknown,
    ApplicationValues
  >({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      role: defaultRole(appRole),
      lines: project.needs.map(need => ({
        needId: need.id,
        kind: need.kind,
        quantity: 0,
        rate: '',
      })),
      availableFrom: '',
    },
  });
  const role = useWatch({ control, name: 'role' });
  const lines = useWatch({ control, name: 'lines' });
  const kinds = ROLE_NEED_KINDS[role];

  const send = handleSubmit(values =>
    submit.mutate({ ...values, projectId: project.id }),
  );

  if (submit.isSuccess && submit.variables) {
    const sent = submit.variables;
    return (
      <DoneView
        title={t('network.apply.sentTitle')}
        body={t('network.apply.sentBody', { company: project.companyName })}
        details={[
          { label: t('network.apply.sentProject'), value: project.name },
          ...sent.lines.map(line => {
            const need = project.needs.find(item => item.id === line.needId);
            return {
              label: need?.title ?? '',
              value: t('network.apply.sentLine', {
                count: line.quantity,
                rate: formatRupees(line.rate),
                unit: need ? t(`network.rateUnits.${need.rateUnit}`) : '',
              }),
            };
          }),
          {
            label: t('network.apply.sentFrom'),
            value: formatShortDate(sent.availableFrom, i18n.language),
          },
        ]}
        primaryAction={{ title: t('network.apply.backToProject'), onPress: onClose }}
      />
    );
  }

  const linesError = formState.errors.lines?.root ?? formState.errors.lines;

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('network.apply.title')}
          subtitle={project.name}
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
      <Card>
        <AppText variant="caption">
          {t('network.apply.direct', { company: project.companyName })}
        </AppText>
      </Card>

      <View style={styles.section}>
        <AppText variant="subheading" accessibilityRole="header">
          {t('network.apply.applyingAs')}
        </AppText>
        <Controller
          control={control}
          name="role"
          render={({ field: { value, onChange } }) => (
            <View style={styles.tiles}>
              {APPLICANT_ROLES.map(option => (
                <OptionTile
                  key={option}
                  icon={ROLE_ICONS[option]}
                  label={t(`network.apply.roles.${option}`)}
                  selected={value === option}
                  onPress={() => onChange(option)}
                />
              ))}
            </View>
          )}
        />
      </View>

      <FormSection title={t('network.apply.whatCanYouSupply')}>
        {project.needs.some(need => kinds.includes(need.kind)) ? (
          project.needs.map((need, index) =>
            kinds.includes(need.kind) ? (
              <View key={need.id} style={styles.supplyRow}>
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{need.title}</AppText>
                  <AppText variant="caption" color="textSecondary">
                    {t('network.apply.projectNeeds', { count: need.quantity })}
                  </AppText>
                </View>
                <View style={styles.stepper}>
                  <Controller
                    control={control}
                    name={`lines.${index}.quantity`}
                    render={({ field: { value, onChange } }) => (
                      <NumberStepper
                        value={value}
                        onChange={onChange}
                        min={0}
                        max={need.quantity}
                        accessibilityLabel={t('network.apply.howMany', {
                          need: need.title,
                        })}
                      />
                    )}
                  />
                </View>
              </View>
            ) : null,
          )
        ) : (
          <AppText variant="caption" color="textSecondary">
            {t('network.apply.nothingForRole', {
              role: t(`network.apply.roles.${role}`),
            })}
          </AppText>
        )}
        {linesError?.message ? (
          <AppText variant="caption" color="danger">
            {errorText(linesError)}
          </AppText>
        ) : null}
      </FormSection>

      {project.needs.some(
        (need, index) => kinds.includes(need.kind) && (lines[index]?.quantity ?? 0) > 0,
      ) ? (
        <FormSection title={t('network.apply.yourRate')}>
          {project.needs.map((need, index) =>
            kinds.includes(need.kind) && (lines[index]?.quantity ?? 0) > 0 ? (
              <Controller
                key={need.id}
                control={control}
                name={`lines.${index}.rate`}
                render={({ field: { value, onChange, onBlur }, fieldState }) => (
                  <TextField
                    label={t('network.apply.rateLabel', {
                      need: need.title,
                      unit: t(`network.rateUnits.${need.rateUnit}`),
                    })}
                    prefix="₹"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="number-pad"
                    error={errorText(fieldState.error)}
                  />
                )}
              />
            ) : null,
          )}
        </FormSection>
      ) : null}

      <FormSection title={t('network.apply.availability')}>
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
  supplyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepper: {
    width: 150,
  },
});
