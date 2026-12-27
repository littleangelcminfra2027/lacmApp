import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, Button, DoneView, Screen } from '@/components';
import { useBackHandler } from '@/hooks/useBackHandler';
import { useSessionStore } from '@/store/sessionStore';
import { spacing } from '@/theme';

import { CompanyDetailsFields } from '../components/CompanyDetailsFields';
import { OfficerCard } from '../components/OfficerCard';
import { MAX_OFFICERS } from '../constants/companyAccount';
import { useSaveCompanyRegistration } from '../hooks/useSaveCompanyRegistration';
import {
  companySignupSchema,
  EMPTY_COMPANY_SIGNUP,
  NEW_OFFICER,
  STEP_ONE_FIELDS,
  type CompanySignupInput,
  type CompanySignupValues,
} from '../schemas/companySignupSchema';

type Step = 'company' | 'officers';

/**
 * "Register your company" in two steps, company details (design 44) then
 * officers (58), ending on "Company sent for verification" (77). Shown after
 * picking the company role.
 */
export function CompanySignupScreen() {
  const { t } = useTranslation();
  const user = useSessionStore(state => state.user);
  const markSignupComplete = useSessionStore(state => state.markSignupComplete);
  const clearRole = useSessionStore(state => state.clearRole);
  const save = useSaveCompanyRegistration();
  const [step, setStep] = useState<Step>('company');

  const { control, handleSubmit, trigger } = useForm<
    CompanySignupInput,
    unknown,
    CompanySignupValues
  >({
    resolver: zodResolver(companySignupSchema),
    defaultValues: EMPTY_COMPANY_SIGNUP,
  });
  const officers = useFieldArray({ control, name: 'officers' });

  const { isSuccess: isSent } = save;
  const goBack = useCallback(() => {
    if (isSent) {
      // The registration is in, so there is no form to go back to.
      markSignupComplete('company');
    } else if (step === 'officers') {
      setStep('company');
    } else {
      clearRole();
    }
  }, [clearRole, isSent, markSignupComplete, step]);
  useBackHandler(goBack);

  const goToOfficers = async () => {
    if (await trigger([...STEP_ONE_FIELDS])) {
      setStep('officers');
    }
  };

  const submit = handleSubmit(values => {
    if (user) {
      save.mutate({ user, values });
    }
  });

  if (save.isSuccess && save.variables) {
    const sent = save.variables.values;
    return (
      <DoneView
        title={t('companySignup.sentTitle')}
        body={t('companySignup.sentBody')}
        details={[
          { label: t('companySignup.sentCompany'), value: sent.companyName },
          {
            label: t('companySignup.sentOfficers'),
            value: String(sent.officers.length),
          },
          {
            label: t('companySignup.sentStatus'),
            value: t('companySignup.waitingForReview'),
          },
        ]}
        primaryAction={{
          title: t('companySignup.goHome'),
          onPress: () => markSignupComplete('company'),
        }}
      />
    );
  }

  const onOfficers = step === 'officers';

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={onOfficers ? t('companySignup.officersTitle') : t('companySignup.title')}
          subtitle={onOfficers ? t('companySignup.stepTwo') : t('companySignup.stepOne')}
          onBack={goBack}
        />
      }
      footer={
        <>
          {save.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('companySignup.saveFailed')}
            </AppText>
          ) : null}
          {onOfficers ? (
            <Button
              title={t('companySignup.submit')}
              onPress={submit}
              loading={save.isPending}
            />
          ) : (
            <Button title={t('companySignup.next')} onPress={goToOfficers} />
          )}
          <AppText variant="caption" color="textSecondary" align="center">
            {t('companySignup.reviewHint')}
          </AppText>
        </>
      }
      contentStyle={styles.content}
    >
      {onOfficers ? (
        <>
          <AppText variant="caption" color="textSecondary">
            {t('companySignup.officersIntro')}
          </AppText>
          {officers.fields.map((field, index) => (
            <OfficerCard
              key={field.id}
              control={control}
              index={index}
              isAdmin={index === 0}
              onRemove={index === 0 ? undefined : () => officers.remove(index)}
            />
          ))}
          {officers.fields.length < MAX_OFFICERS ? (
            <Button
              title={t('companySignup.addOfficer')}
              icon={Plus}
              variant="secondary"
              onPress={() => officers.append({ ...NEW_OFFICER })}
            />
          ) : null}
        </>
      ) : (
        <CompanyDetailsFields control={control} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
});
