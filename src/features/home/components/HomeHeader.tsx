import { Mic, Search, SlidersHorizontal } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, Logo } from '@/components';
import { LanguagePill } from '@/features/language';
import { NotificationBell } from '@/features/notifications';
import { colors, radius, shadows, spacing } from '@/theme';

export interface HomeHeaderProps {
  onSearchPress: () => void;
  onSimpleViewPress: () => void;
  onNotificationsPress: () => void;
}

/** Green header of the full home screen: brand, language, search and view switch. */
export function HomeHeader({
  onSearchPress,
  onSimpleViewPress,
  onNotificationsPress,
}: HomeHeaderProps) {
  const { t } = useTranslation();

  return (
    <AppHeader
      rounded
      leading={
        <View style={styles.brand}>
          <Logo size="sm" framed />
          <AppText variant="heading" color="textOnPrimary">
            {t('common.appName')}
          </AppText>
        </View>
      }
      right={
        <View style={styles.actions}>
          <NotificationBell onPress={onNotificationsPress} />
          <LanguagePill />
        </View>
      }
    >
      <Pressable
        onPress={onSearchPress}
        accessibilityRole="search"
        accessibilityLabel={t('home.searchPlaceholder')}
        style={styles.search}
      >
        <Search size={20} color={colors.textMuted} />
        <AppText color="textMuted" style={styles.searchText} numberOfLines={1}>
          {t('home.searchPlaceholder')}
        </AppText>
        <View style={styles.mic}>
          <Mic size={18} color={colors.textPrimary} />
        </View>
      </Pressable>

      <View style={styles.bottomRow}>
        <View style={styles.hint}>
          <Mic size={14} color={colors.textOnPrimary} />
          <AppText variant="caption" color="textOnPrimary">
            {t('home.speakHint')}
          </AppText>
        </View>
        <Pressable
          onPress={onSimpleViewPress}
          style={styles.viewPill}
          accessibilityRole="button"
        >
          <SlidersHorizontal size={14} color={colors.textOnPrimary} />
          <AppText variant="label" color="textOnPrimary">
            {t('home.simpleView')}
          </AppText>
        </Pressable>
      </View>
    </AppHeader>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  search: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    minHeight: 50,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  searchText: {
    flex: 1,
  },
  mic: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  bottomRow: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    opacity: 0.9,
  },
  viewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
});
