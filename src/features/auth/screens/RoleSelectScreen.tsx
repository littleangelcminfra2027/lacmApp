import { ArrowLeftRight, CircleCheck } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, Button, Screen } from '@/components';
import { useHindiHint } from '@/i18n/useHindiHint';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSessionStore } from '@/store/sessionStore';
import { colors, radius, spacing } from '@/theme';
import { USER_ROLES, type UserRole } from '@/types/user';
import { toDisplayPhone } from '@/utils/phone';

import { RoleOption } from '../components/RoleOption';
import { useSaveRole } from '../hooks/useAuthMutations';
import { authErrorMessageKey } from '../utils/authErrorMessage';

type Props = RootStackScreenProps<'RoleSelect' | 'SwitchRole'>;

/** "How will you use LACM?" (design screen 7). Also used to switch role later. */
export function RoleSelectScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const hindiHint = useHindiHint();
  const user = useSessionStore(state => state.user);
  const currentRole = useSessionStore(state => state.role);
  const saveRole = useSaveRole();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(currentRole);

  const isSwitching = route.name === 'SwitchRole';
  const titleHint = hindiHint('role.title');

  const handleContinue = () => {
    if (!user || !selectedRole) {
      return;
    }
    saveRole.mutate(
      { user, role: selectedRole },
      {
        onSuccess: () => {
          // During sign-up the navigator moves to Home by itself once a role is saved.
          if (isSwitching) {
            navigation.goBack();
          }
        },
      },
    );
  };

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('common.appName')}
          onBack={isSwitching ? navigation.goBack : undefined}
        />
      }
      footer={
        <>
          {saveRole.error ? (
            <AppText variant="caption" color="danger" align="center">
              {t(authErrorMessageKey(saveRole.error))}
            </AppText>
          ) : null}
          <Button
            title={
              selectedRole
                ? t('role.continueAs', { role: t(`role.${selectedRole}.name`) })
                : t('role.chooseOne')
            }
            onPress={handleContinue}
            disabled={!selectedRole}
            loading={saveRole.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      {user ? (
        <View style={styles.verified}>
          <CircleCheck size={14} color={colors.success} />
          <AppText variant="tiny" color="success">
            {t('role.phoneVerified', { phone: toDisplayPhone(user.phone) })}
          </AppText>
        </View>
      ) : null}

      <View>
        <AppText variant="title" accessibilityRole="header">
          {t('role.title')}
        </AppText>
        {titleHint ? (
          <AppText variant="bodyStrong" color="textSecondary">
            {titleHint}
          </AppText>
        ) : null}
      </View>

      <View style={styles.options} accessibilityRole="radiogroup">
        {USER_ROLES.map(role => (
          <RoleOption
            key={role}
            role={role}
            selected={role === selectedRole}
            onSelect={setSelectedRole}
          />
        ))}
      </View>

      <View style={styles.switchHint}>
        <ArrowLeftRight size={14} color={colors.textMuted} />
        <AppText variant="caption" color="textSecondary">
          {t('role.switchHint')}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  verified: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
    backgroundColor: colors.successSoft,
  },
  options: {
    gap: spacing.md,
  },
  switchHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
