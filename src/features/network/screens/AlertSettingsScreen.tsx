import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Switch, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, Button, Chip, Screen } from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';

import { ALERT_CHANNELS, ALERT_DISTANCES_KM, NEED_KINDS } from '../constants/network';
import { useAlertSettings, useSaveAlertSettings } from '../hooks/useAlertSettings';
import {
  alertSettingsSchema,
  type AlertSettingsValues,
} from '../schemas/alertSettingsSchema';

type Props = RootStackScreenProps<'AlertSettings'>;

interface ToggleRowProps {
  title: string;
  hint: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

function ToggleRow({ title, hint, value, onChange }: ToggleRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.flex}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="caption" color="textSecondary">
          {hint}
        </AppText>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primaryLight, false: colors.borderStrong }}
        thumbColor={colors.surface}
        accessibilityLabel={title}
      />
    </View>
  );
}

/** Which live requirements reach the user, how far away and how (design 66). */
export function AlertSettingsScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const errorText = useFieldErrorText();
  const current = useAlertSettings();
  const save = useSaveAlertSettings();

  const { control, handleSubmit } = useForm<AlertSettingsValues>({
    resolver: zodResolver(alertSettingsSchema),
    defaultValues: current,
  });

  const submit = handleSubmit(values => {
    save(values);
    navigation.goBack();
  });

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('network.alerts.title')}
          subtitle={t('network.alerts.subtitle')}
          onBack={navigation.goBack}
        />
      }
      footer={<Button title={t('network.alerts.save')} onPress={submit} />}
      contentStyle={styles.content}
    >
      <Controller
        control={control}
        name="kinds"
        render={({ field: { value, onChange }, fieldState }) => (
          <FormSection title={t('network.alerts.alertMeFor')}>
            {NEED_KINDS.map(kind => (
              <ToggleRow
                key={kind}
                title={t(`network.alerts.kinds.${kind}.title`)}
                hint={t(`network.alerts.kinds.${kind}.hint`)}
                value={value.includes(kind)}
                onChange={on =>
                  onChange(on ? [...value, kind] : value.filter(item => item !== kind))
                }
              />
            ))}
            {fieldState.error ? (
              <AppText variant="caption" color="danger">
                {errorText(fieldState.error)}
              </AppText>
            ) : null}
          </FormSection>
        )}
      />

      <Controller
        control={control}
        name="distanceKm"
        render={({ field: { value, onChange } }) => (
          <View style={styles.section}>
            <AppText variant="subheading" accessibilityRole="header">
              {t('network.alerts.howFar')}
            </AppText>
            <View style={styles.chips}>
              {ALERT_DISTANCES_KM.map(km => (
                <Chip
                  key={km ?? 'all'}
                  label={
                    km === null
                      ? t('network.alerts.allIndia')
                      : t('network.alerts.km', { km })
                  }
                  selected={value === km}
                  onPress={() => onChange(km)}
                />
              ))}
            </View>
          </View>
        )}
      />

      <Controller
        control={control}
        name="channels"
        render={({ field: { value, onChange } }) => (
          <FormSection title={t('network.alerts.sendBy')}>
            {ALERT_CHANNELS.map(channel => (
              <ToggleRow
                key={channel}
                title={t(`network.alerts.channels.${channel}.title`)}
                hint={t(`network.alerts.channels.${channel}.hint`)}
                value={value[channel]}
                onChange={on => onChange({ ...value, [channel]: on })}
              />
            ))}
          </FormSection>
        )}
      />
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
});
