import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, ChevronRight, CircleCheck, Lock, Mail } from 'lucide-react-native';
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
import { useFieldErrorText } from '@/forms';
import { formatCountdown, useCountdown } from '@/hooks/useCountdown';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, radius, spacing } from '@/theme';

import { OtpInput } from '../components/OtpInput';
import { useSendEmailOtp, useVerifyOfficerOtp } from '../hooks/useAuthMutations';
import {
  workEmailSchema,
  type WorkEmailInput,
  type WorkEmailValues,
} from '../schemas/workEmailSchema';
import { authErrorMessageKey } from '../utils/authErrorMessage';

type Props = RootStackScreenProps<'CompanyLogin'>;

/** Work email and code for company admins and officers (design 56). */
export function CompanyLoginScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const errorText = useFieldErrorText();
  const sendCode = useSendEmailOtp();
  const verify = useVerifyOfficerOtp();
  const resendTimer = useCountdown(OTP_RESEND_SECONDS);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState('');

  const { control, handleSubmit } = useForm<WorkEmailInput, unknown, WorkEmailValues>({
    resolver: zodResolver(workEmailSchema),
    defaultValues: { email: '' },
  });

  const requestCode = handleSubmit(({ email }) =>
    sendCode.mutate(email, {
      onSuccess: () => {
        setSentTo(email);
        setCode('');
        verify.reset();
        resendTimer.restart();
      },
    }),
  );

  const submitCode = () => {
    if (!sentTo || code.length !== OTP_LENGTH || verify.isPending) {
      return;
    }
    // On success the session store changes and the navigator moves on by itself.
    verify.mutate({ email: sentTo, code });
  };

  // Log in as soon as the last digit is typed.
  useEffect(() => {
    if (code.length === OTP_LENGTH) {
      submitCode();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to the code changing
  }, [code]);

  const changeEmail = () => {
    setSentTo(null);
    setCode('');
    verify.reset();
  };

  const isCodeStep = sentTo !== null;
  const sendError = sendCode.error ? t(authErrorMessageKey(sendCode.error)) : undefined;
  const verifyError = verify.error ? t(authErrorMessageKey(verify.error)) : undefined;

  return (
    <Screen
      scroll
      edges={['bottom']}
      backgroundColor={colors.surface}
      header={<AppHeader title={t('companyLogin.title')} onBack={navigation.goBack} />}
      footer={
        isCodeStep ? (
          <Button
            title={t('companyLogin.logIn')}
            onPress={submitCode}
            loading={verify.isPending}
            disabled={code.length !== OTP_LENGTH}
          />
        ) : (
          <Button
            title={t('companyLogin.sendCode')}
            onPress={requestCode}
            loading={sendCode.isPending}
          />
        )
      }
      contentStyle={styles.content}
    >
      <Logo size="md" style={styles.logo} />
      <View style={styles.heading}>
        <AppText variant="title" accessibilityRole="header">
          {t('companyLogin.heading')}
        </AppText>
        <AppText color="textSecondary">{t('companyLogin.intro')}</AppText>
      </View>

      <Controller
        control={control}
        name="email"
        render={({ field: { value, onChange, onBlur }, fieldState }) => (
          <TextField
            label={t('companyLogin.workEmail')}
            icon={Mail}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={t('companyLogin.emailPlaceholder')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            autoComplete="email"
            editable={!isCodeStep}
            returnKeyType="done"
            onSubmitEditing={() => requestCode()}
            error={errorText(fieldState.error) ?? sendError}
            right={
              isCodeStep ? (
                <Pressable onPress={changeEmail} hitSlop={8} accessibilityRole="button">
                  <AppText variant="label" color="primary">
                    {t('common.change')}
                  </AppText>
                </Pressable>
              ) : null
            }
          />
        )}
      />

      {isCodeStep ? (
        <Card style={styles.codeCard}>
          <View style={styles.row}>
            <CircleCheck size={16} color={colors.success} />
            <AppText variant="label" style={styles.flex}>
              {t('companyLogin.codeSent')}
            </AppText>
          </View>
          <OtpInput
            value={code}
            onChange={setCode}
            length={OTP_LENGTH}
            hasError={verify.isError}
            autoFocus
            accessibilityLabel={t('auth.enterOtp', { count: OTP_LENGTH })}
          />
          {verifyError ? (
            <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
              {verifyError}
            </AppText>
          ) : null}
          {resendTimer.isRunning ? (
            <AppText variant="caption" color="textSecondary">
              {t('auth.resendIn', { time: formatCountdown(resendTimer.remaining) })}
            </AppText>
          ) : (
            <Pressable
              onPress={() => sendCode.mutate(sentTo, { onSuccess: resendTimer.restart })}
              disabled={sendCode.isPending}
              accessibilityRole="button"
            >
              <AppText variant="label" color="primary">
                {t('auth.resend')}
              </AppText>
            </Pressable>
          )}
        </Card>
      ) : null}

      <View style={styles.row}>
        <Lock size={14} color={colors.textMuted} />
        <AppText variant="caption" color="textSecondary" style={styles.flex}>
          {t('companyLogin.addedOnly')}
        </AppText>
      </View>

      <Pressable
        onPress={() => navigation.navigate('Login')}
        accessibilityRole="button"
        style={styles.register}
      >
        <Building2 size={18} color={colors.primary} />
        <AppText variant="label" color="primary" style={styles.flex}>
          {t('companyLogin.registerCompany')}
        </AppText>
        <ChevronRight size={18} color={colors.primary} />
      </Pressable>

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
    gap: spacing.xs,
  },
  codeCard: {
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  register: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
});
