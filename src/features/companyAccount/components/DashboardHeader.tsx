import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, Logo } from '@/components';
import { NotificationBell } from '@/features/notifications';
import { spacing } from '@/theme';

import type { CompanyAccount } from '../api/types';

export interface DashboardHeaderProps {
  /** Missing while the account loads. */
  account: CompanyAccount | null | undefined;
  onNotificationsPress: () => void;
}

/** Green header with the company's name and who is logged in (design 46). */
export function DashboardHeader({ account, onNotificationsPress }: DashboardHeaderProps) {
  const { t } = useTranslation();

  return (
    <AppHeader
      rounded
      leading={
        <View style={styles.brand}>
          <Logo size="sm" framed />
          <View style={styles.flex}>
            <AppText variant="caption" color="textOnPrimary">
              {t('companyDashboard.title')}
            </AppText>
            <AppText variant="heading" color="textOnPrimary" numberOfLines={1}>
              {account?.name ?? t('common.appName')}
            </AppText>
          </View>
        </View>
      }
      right={<NotificationBell onPress={onNotificationsPress} />}
    >
      {account ? (
        <AppText variant="caption" color="textOnPrimary" style={styles.loggedIn}>
          {t('companyDashboard.loggedInAs', {
            name: account.officerName,
            level: t(`network.directory.levels.${account.officerLevel}.title`),
          })}
        </AppText>
      ) : null}
    </AppHeader>
  );
}

const styles = StyleSheet.create({
  brand: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  loggedIn: {
    marginTop: spacing.md,
  },
});
