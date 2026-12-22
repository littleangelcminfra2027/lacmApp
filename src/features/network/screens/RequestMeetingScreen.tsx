import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, ShieldCheck, UserX } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  DatePickerField,
  DoneView,
  EmptyState,
  LoadingView,
  Screen,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { addDays, formatShortDate, toIsoDate } from '@/utils/date';
import { formatHour } from '@/utils/format';

import type { OfficeContact } from '../api/types';
import { MEETING_HOURS, MEETING_MODES, MEETING_TOPICS } from '../constants/network';
import { useSubmitMeetingRequest } from '../hooks/useCompanyRequests';
import { useCompany, useProject } from '../hooks/useNetwork';
import {
  MEETING_MESSAGE_MAX_LENGTH,
  meetingSchema,
  type MeetingInput,
  type MeetingValues,
} from '../schemas/meetingSchema';

type Props = RootStackScreenProps<'RequestMeeting'>;

/** How far ahead a meeting can be asked for. */
const MAX_DAYS_AHEAD = 30;

/** "Request meeting" with a company-authorised contact (designs 64 and 78). */
export function RequestMeetingScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { companyId, contactId, projectId } = route.params;
  const company = useCompany(companyId);
  const project = useProject(projectId);

  const contacts = projectId
    ? project.data?.contacts
    : company.data && [
        ...company.data.company.contacts,
        ...company.data.company.officers,
      ];
  const contact = contacts?.find(item => item.id === contactId);
  const loading = company.isPending || (projectId !== undefined && project.isPending);

  if (loading) {
    return <LoadingView />;
  }
  if (!company.data || !contact) {
    return (
      <Screen edges={['bottom']} header={<AppHeader onBack={navigation.goBack} />}>
        <EmptyState icon={UserX} title={t('network.meeting.contactNotFound')} />
      </Screen>
    );
  }
  return (
    <MeetingForm
      companyId={companyId}
      companyName={company.data.company.name}
      projectId={projectId}
      contact={contact}
      onClose={navigation.goBack}
    />
  );
}

interface MeetingFormProps {
  companyId: string;
  companyName: string;
  projectId?: string;
  contact: OfficeContact;
  onClose: () => void;
}

function MeetingForm({
  companyId,
  companyName,
  projectId,
  contact,
  onClose,
}: MeetingFormProps) {
  const { t, i18n } = useTranslation();
  const errorText = useFieldErrorText();
  const submit = useSubmitMeetingRequest();
  const today = toIsoDate(new Date());

  const { control, handleSubmit } = useForm<MeetingInput, unknown, MeetingValues>({
    resolver: zodResolver(meetingSchema),
    defaultValues: { topic: 'machines', mode: 'office', date: '', hour: 12, message: '' },
  });

  const send = handleSubmit(values =>
    submit.mutate({ ...values, companyId, contactId: contact.id, projectId }),
  );

  if (submit.isSuccess && submit.variables) {
    const sent = submit.variables;
    return (
      <DoneView
        title={t('network.meeting.sentTitle')}
        body={t('network.meeting.sentBody', { name: contact.name ?? contact.title })}
        details={[
          { label: t('network.meeting.sentWith'), value: contact.name ?? contact.title },
          {
            label: t('network.meeting.sentAbout'),
            value: t(`network.meeting.topics.${sent.topic}`),
          },
          {
            label: t('network.meeting.sentAskedFor'),
            value: t('network.meeting.sentWhen', {
              mode: t(`network.meeting.modes.${sent.mode}`),
              date: formatShortDate(sent.date, i18n.language),
              time: formatHour(sent.hour, i18n.language),
            }),
          },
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
          title={t('network.meeting.title')}
          subtitle={t('network.companyAuthorised')}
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
            title={t('network.meeting.send')}
            onPress={send}
            loading={submit.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <Card style={styles.contact}>
        <Avatar name={contact.name ?? contact.title} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{contact.name ?? contact.title}</AppText>
          <AppText variant="caption" color="textSecondary">
            {contact.name
              ? `${contact.title} · ${companyName}`
              : `${contact.purpose} · ${companyName}`}
          </AppText>
          <View style={styles.badge}>
            <Badge
              label={t('network.companyAuthorised')}
              tone="success"
              icon={ShieldCheck}
            />
          </View>
        </View>
      </Card>

      <Controller
        control={control}
        name="topic"
        render={({ field: { value, onChange } }) => (
          <View style={styles.section}>
            <AppText variant="subheading" accessibilityRole="header">
              {t('network.meeting.whatAbout')}
            </AppText>
            <View style={styles.chips}>
              {MEETING_TOPICS.map(topic => (
                <Chip
                  key={topic}
                  label={t(`network.meeting.topics.${topic}`)}
                  selected={value === topic}
                  onPress={() => onChange(topic)}
                />
              ))}
            </View>
          </View>
        )}
      />

      <Controller
        control={control}
        name="mode"
        render={({ field: { value, onChange } }) => (
          <View style={styles.section}>
            <AppText variant="subheading" accessibilityRole="header">
              {t('network.meeting.howToMeet')}
            </AppText>
            <View style={styles.chips}>
              {MEETING_MODES.map(mode => (
                <Chip
                  key={mode}
                  label={t(`network.meeting.modes.${mode}`)}
                  selected={value === mode}
                  onPress={() => onChange(mode)}
                />
              ))}
            </View>
          </View>
        )}
      />

      <FormSection title={t('network.meeting.when')}>
        <Controller
          control={control}
          name="date"
          render={({ field: { value, onChange }, fieldState }) => (
            <DatePickerField
              label={t('network.meeting.preferredDate')}
              value={value}
              onChange={onChange}
              minDate={addDays(today, 1)}
              maxDate={addDays(today, MAX_DAYS_AHEAD)}
              error={errorText(fieldState.error)}
            />
          )}
        />
        <Controller
          control={control}
          name="hour"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chips}>
              {MEETING_HOURS.map(hour => (
                <Chip
                  key={hour}
                  label={formatHour(hour, i18n.language)}
                  selected={value === hour}
                  onPress={() => onChange(hour)}
                />
              ))}
            </View>
          )}
        />
        <Controller
          control={control}
          name="message"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('network.meeting.message')}
              placeholder={t('network.meeting.messagePlaceholder')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              multiline
              maxLength={MEETING_MESSAGE_MAX_LENGTH}
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>

      <View style={styles.note}>
        <Lock size={14} color={colors.textMuted} />
        <AppText variant="caption" color="textMuted" style={styles.flex}>
          {t('network.meeting.privacyNote')}
        </AppText>
      </View>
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
  contact: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  badge: {
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
  section: {
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
