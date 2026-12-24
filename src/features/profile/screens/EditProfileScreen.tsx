import { zodResolver } from '@hookform/resolvers/zod';
import { CircleCheck, Mail, MapPin, Phone, User } from 'lucide-react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Avatar,
  Button,
  LoadingView,
  Screen,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSessionStore } from '@/store/sessionStore';
import { colors, spacing } from '@/theme';
import { toDisplayPhone } from '@/utils/phone';

import type { MyProfile } from '../api/profileApi';
import { useMyProfile, useUpdateMyProfile } from '../hooks/useMyProfile';
import { profileSchema, type ProfileValues } from '../schemas/profileSchema';

type Props = RootStackScreenProps<'EditProfile'>;

/** "Edit profile": name, area and email; the mobile number is fixed (design 59). */
export function EditProfileScreen({ navigation }: Props) {
  const { data: profile } = useMyProfile();
  if (!profile) {
    return <LoadingView />;
  }
  return <EditProfileForm profile={profile} onDone={navigation.goBack} />;
}

interface EditProfileFormProps {
  profile: MyProfile;
  onDone: () => void;
}

function EditProfileForm({ profile, onDone }: EditProfileFormProps) {
  const { t } = useTranslation();
  const errorText = useFieldErrorText();
  const phone = useSessionStore(state => state.user?.phone ?? '');
  const update = useUpdateMyProfile();

  const { control, handleSubmit } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: profile,
  });
  const name = useWatch({ control, name: 'name' });

  const save = handleSubmit(values => update.mutate(values, { onSuccess: onDone }));

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={<AppHeader title={t('profile.edit.title')} onBack={onDone} />}
      footer={
        <>
          {update.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('profile.edit.saveFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('profile.edit.save')}
            onPress={save}
            loading={update.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <View style={styles.avatar}>
        <Avatar name={name.trim() || '?'} size={88} tone="accent" />
      </View>

      <FormSection title={t('profile.edit.details')}>
        <Controller
          control={control}
          name="name"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('profile.edit.name')}
              icon={User}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="words"
              autoComplete="name"
              error={errorText(fieldState.error)}
            />
          )}
        />
        <TextField
          label={t('profile.edit.mobile')}
          icon={Phone}
          value={toDisplayPhone(phone)}
          editable={false}
          right={
            <View style={styles.verified}>
              <CircleCheck size={14} color={colors.success} />
              <AppText variant="tiny" color="success">
                {t('profile.edit.otpVerified')}
              </AppText>
            </View>
          }
        />
        <Controller
          control={control}
          name="area"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('profile.edit.area')}
              placeholder={t('profile.edit.areaPlaceholder')}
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
          name="email"
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label={t('profile.edit.email')}
              placeholder={t('profile.edit.emailPlaceholder')}
              icon={Mail}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={errorText(fieldState.error)}
            />
          )}
        />
      </FormSection>
      <AppText variant="caption" color="textSecondary">
        {t('profile.edit.mobileHint')}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  avatar: {
    alignItems: 'center',
  },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
});
