import {
  Bell,
  Box,
  CircleHelp,
  ClipboardList,
  Gift,
  Globe,
  Heart,
  Inbox,
  LayoutGrid,
  LogOut,
  Pencil,
  Truck,
  Wallet,
} from 'lucide-react-native';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, Card, IconTile } from '@/components';
import { SUPPORT_PHONE } from '@/config/constants';
import { ROLE_ICONS, useSignOut } from '@/features/auth';
import { useAppLanguage } from '@/features/language';
import { LANGUAGES } from '@/i18n';
import type { MainTabScreenProps } from '@/navigation/types';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useSessionStore } from '@/store/sessionStore';
import { colors, radius, spacing } from '@/theme';
import { isProviderRole } from '@/types/user';
import { openWhatsApp } from '@/utils/contact';
import { toDisplayPhone } from '@/utils/phone';

import { SettingsRow } from '../components/SettingsRow';
import { useMyProfile } from '../hooks/useMyProfile';

type Props = MainTabScreenProps<'Profile'>;

/** Profile and settings (design screen 87, first version). */
export function ProfileScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const user = useSessionStore(state => state.user);
  const role = useSessionStore(state => state.role);
  const homeMode = usePreferencesStore(state => state.homeMode);
  const setHomeMode = usePreferencesStore(state => state.setHomeMode);
  const { language } = useAppLanguage();
  const signOut = useSignOut();
  const { data: profile } = useMyProfile();
  // Officers sign in with their work email and have no phone on the account.
  const contact = user?.phone ? toDisplayPhone(user.phone) : user?.email ?? '';

  const inviteFriend = () => {
    Share.share({ message: t('profile.inviteMessage') }).catch(() => {
      // Closing the share sheet without sharing is not an error worth showing.
    });
  };

  const confirmLogout = () => {
    Alert.alert(t('profile.logoutConfirmTitle'), t('profile.logoutConfirmBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('profile.logout'),
        style: 'destructive',
        onPress: () => signOut.mutate(),
      },
    ]);
  };

  return (
    <View style={styles.flex}>
      <AppHeader
        title={t('profile.title')}
        right={
          <Pressable
            onPress={() => navigation.navigate('EditProfile')}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('profile.edit.title')}
          >
            <Pencil size={20} color={colors.textOnPrimary} />
          </Pressable>
        }
      >
        {user ? (
          <View style={styles.identity}>
            {profile?.name ? (
              <AppText variant="heading" color="textOnPrimary">
                {profile.name}
              </AppText>
            ) : null}
            <AppText variant="bodyStrong" color="textOnPrimary">
              {profile?.area ? `${contact} · ${profile.area}` : contact}
            </AppText>
          </View>
        ) : null}
      </AppHeader>

      <ScrollView contentContainerStyle={styles.content}>
        {role ? (
          <Card
            onPress={() => navigation.navigate('SwitchRole')}
            style={styles.roleCard}
            accessibilityLabel={t('profile.switchRole')}
          >
            <IconTile icon={ROLE_ICONS[role]} tone="solidPrimary" />
            <View style={styles.flex}>
              <AppText variant="caption" color="textSecondary">
                {t('profile.switchRole')}
              </AppText>
              <AppText variant="subheading">{t(`role.${role}.name`)}</AppText>
            </View>
          </Card>
        ) : null}

        <Card style={styles.settings}>
          <SettingsRow
            icon={ClipboardList}
            title={t('profile.myJobs')}
            subtitle={t('profile.myJobsHint')}
            onPress={() => navigation.navigate('MyJobs')}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={Truck}
            title={t('rentals.myTitle')}
            subtitle={t('rentals.myHint')}
            onPress={() => navigation.navigate('MyBookings')}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={Box}
            title={t('purchases.myTitle')}
            subtitle={t('purchases.myHint')}
            onPress={() => navigation.navigate('MyMaterialOrders')}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={Heart}
            title={t('saved.title')}
            subtitle={t('saved.profileHint')}
            onPress={() => navigation.navigate('Saved')}
          />
          {isProviderRole(role) ? (
            <>
              <View style={styles.divider} />
              <SettingsRow
                icon={Inbox}
                title={t('provider.inboxTitle')}
                subtitle={t('provider.bannerHint')}
                onPress={() => navigation.navigate('Requests')}
              />
              <View style={styles.divider} />
              <SettingsRow
                icon={Wallet}
                title={t('provider.earnings')}
                subtitle={t('provider.earningsHint')}
                onPress={() => navigation.navigate('Earnings')}
              />
            </>
          ) : null}
        </Card>

        <AppText variant="label" color="textSecondary">
          {t('profile.settings')}
        </AppText>
        <Card style={styles.settings}>
          <SettingsRow
            icon={Globe}
            title={t('profile.language')}
            subtitle={t('profile.languageHint', { count: LANGUAGES.length })}
            value={<AppText variant="label">{language.nativeName}</AppText>}
            onPress={() => navigation.navigate('Language', { mode: 'settings' })}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={LayoutGrid}
            title={t('profile.simpleView')}
            subtitle={t('profile.simpleViewHint')}
            value={
              <Switch
                value={homeMode === 'simple'}
                onValueChange={isOn => setHomeMode(isOn ? 'simple' : 'full')}
                trackColor={{ true: colors.primaryLight, false: colors.borderStrong }}
                thumbColor={colors.surface}
                accessibilityLabel={t('profile.simpleView')}
              />
            }
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={Bell}
            title={t('notifications.title')}
            subtitle={t('profile.notificationsHint')}
            onPress={() => navigation.navigate('Notifications')}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={CircleHelp}
            title={t('profile.help')}
            subtitle={t('profile.helpHint')}
            onPress={() => openWhatsApp(SUPPORT_PHONE)}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={Gift}
            title={t('profile.invite')}
            subtitle={t('profile.inviteHint')}
            onPress={inviteFriend}
          />
        </Card>

        <Pressable
          onPress={confirmLogout}
          disabled={signOut.isPending}
          accessibilityRole="button"
          style={styles.logout}
        >
          <LogOut size={18} color={colors.danger} />
          <AppText variant="bodyStrong" color="danger">
            {t('profile.logout')}
          </AppText>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  identity: {
    marginTop: spacing.xs,
    gap: spacing.xxs,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.huge,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  settings: {
    paddingVertical: spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.dangerSoft,
    backgroundColor: colors.surface,
  },
});
