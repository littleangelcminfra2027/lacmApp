import { zodResolver } from '@hookform/resolvers/zod';
import type { ParseKeys } from 'i18next';
import { Building2, CircleCheck, Phone } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  DemoModeNotice,
  Logo,
  Screen,
  TextField,
} from '@/components';
import { OTP_LENGTH, OTP_RESEND_SECONDS } from '@/config/constants';
import { formatCountdown, useCountdown } from '@/hooks/useCountdown';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { formatIndianMobile, toDisplayPhone } from '@/utils/phone';

import { OtpInput } from '../components/OtpInput';
import { useSendOtp, useVerifyOtp } from '../hooks/useAuthMutations';
import {
  phoneFormSchema,
  type PhoneFormInput,
  type PhoneFormValues,
} from '../schemas/phoneSchema';
import { authErrorMessageKey } from '../utils/authErrorMessage';

type Props = RootStackScreenProps<'Login'>;

/** Phone number and OTP on one screen (design screen 6). */
export function LoginScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const sendOtp = useSendOtp();
  const verifyOtp = useVerifyOtp();
  const resendTimer = useCountdown(OTP_RESEND_SECONDS);

  const [sentToPhone, setSentToPhone] = useState<string | null>(null);
  const [code, setCode] = useState('');

  const { control, handleSubmit, formState } = useForm<
    PhoneFormInput,
    unknown,
    PhoneFormValues
  >({
    resolver: zodResolver(phoneFormSchema),
    defaultValues: { phone: '' },
  });

  const requestOtp = handleSubmit(({ phone }) => {
    sendOtp.mutate(phone, {
      onSuccess: () => {
        setSentToPhone(phone);
        setCode('');
        verifyOtp.reset();
        resendTimer.restart();
      },
    });
  });

  const submitCode = () => {
    if (!sentToPhone || code.length !== OTP_LENGTH || verifyOtp.isPending) {
      return;
    }
    // On success the session store changes and the navigator moves on by itself.
    verifyOtp.mutate({ phone: sentToPhone, code });
  };

  // Verify as soon as the last digit is typed or auto-filled from the SMS.
  useEffect(() => {
    if (code.length === OTP_LENGTH) {
      submitCode();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to the code changing
  }, [code]);

  const resendOtp = () => {
    if (!sentToPhone) {
      return;
    }
    sendOtp.mutate(sentToPhone, { onSuccess: resendTimer.restart });
  };

  const editPhone = () => {
    setSentToPhone(null);
    setCode('');
    verifyOtp.reset();
  };

  const isOtpStep = sentToPhone !== null;
  const phoneError = formState.errors.phone?.message as ParseKeys | undefined;
  const sendError = sendOtp.error ? t(authErrorMessageKey(sendOtp.error)) : undefined;
  const verifyError = verifyOtp.error
    ? t(authErrorMessageKey(verifyOtp.error))
    : undefined;

  return (
    <Screen
      scroll
      edges={['bottom']}
      backgroundColor={colors.surface}
      header={
        <AppHeader
          title={t('auth.loginTitle')}
          onBack={navigation.canGoBack() ? navigation.goBack : undefined}
        />
      }
      footer={
        isOtpStep ? (
          <Button
            title={t('auth.verifyAndContinue')}
            onPress={submitCode}
            loading={verifyOtp.isPending}
            disabled={code.length !== OTP_LENGTH}
          />
        ) : (
          <Button
            title={t('auth.sendOtp')}
            onPress={requestOtp}
            loading={sendOtp.isPending}
          />
        )
      }
      contentStyle={styles.content}
    >
      <Logo size="md" style={styles.logo} />

      <View style={styles.heading}>
        <AppText variant="title" accessibilityRole="header">
          {t('auth.enterMobile')}
        </AppText>
      </View>

      <Controller
        control={control}
        name="phone"
        render={({ field: { value, onChange, onBlur } }) => (
          <TextField
            label={t('auth.mobileLabel')}
            prefix="+91"
            value={isOtpStep ? formatIndianMobile(value) : value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={t('auth.mobilePlaceholder')}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            maxLength={14}
            editable={!isOtpStep}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => requestOtp()}
            error={phoneError ? t(phoneError) : sendError}
            right={
              isOtpStep ? (
                <Pressable onPress={editPhone} hitSlop={8} accessibilityRole="button">
                  <AppText variant="label" color="primary">
                    {t('common.change')}
                  </AppText>
                </Pressable>
              ) : null
            }
          />
        )}
      />

      {isOtpStep ? (
        <Card style={styles.otpCard}>
          <View style={styles.sentRow}>
            <CircleCheck size={16} color={colors.success} />
            <AppText variant="label" style={styles.flex}>
              {t('auth.otpSentTo', { phone: toDisplayPhone(sentToPhone) })}
            </AppText>
          </View>
          <OtpInput
            value={code}
            onChange={setCode}
            length={OTP_LENGTH}
            hasError={verifyOtp.isError}
            autoFocus
            accessibilityLabel={t('auth.enterOtp', { count: OTP_LENGTH })}
          />
          {verifyError ? (
            <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
              {verifyError}
            </AppText>
          ) : null}
          <View style={styles.resendRow}>
            {resendTimer.isRunning ? (
              <AppText variant="caption" color="textSecondary">
                {t('auth.resendIn', { time: formatCountdown(resendTimer.remaining) })}
              </AppText>
            ) : (
              <Pressable
                onPress={resendOtp}
                disabled={sendOtp.isPending}
                accessibilityRole="button"
              >
                <AppText variant="label" color="primary">
                  {t('auth.resend')}
                </AppText>
              </Pressable>
            )}
            <AppText variant="caption" color="textMuted">
              {t('auth.autoReading')}
            </AppText>
          </View>
        </Card>
      ) : null}

      <View style={styles.privacy}>
        <Phone size={14} color={colors.textMuted} />
        <AppText variant="caption" color="textSecondary" style={styles.flex}>
          {t('auth.privacyNote')}
        </AppText>
      </View>

      {isOtpStep ? null : (
        <Pressable
          onPress={() => navigation.navigate('CompanyLogin')}
          accessibilityRole="button"
          style={styles.privacy}
        >
          <Building2 size={16} color={colors.primary} />
          <AppText variant="label" color="primary" style={styles.flex}>
            {t('auth.companyLogin')}
          </AppText>
        </Pressable>
      )}

      <DemoModeNotice />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  logo: {
    alignSelf: 'center',
  },
  heading: {
    gap: spacing.xxs,
  },
  otpCard: {
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  sentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  privacy: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
