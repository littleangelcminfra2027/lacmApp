import { Bell } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, spacing } from '@/theme';

import { useUnreadCount } from '../hooks/useNotifications';

/** Bell for green headers, with the unread count on it. */
export function NotificationBell({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const { data: unread = 0 } = useUnreadCount();
  const label =
    unread > 0
      ? t('notifications.bellUnread', { count: unread })
      : t('notifications.title');

  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.bell}
    >
      <Bell size={20} color={colors.textOnPrimary} />
      {unread > 0 ? (
        <View style={styles.badge}>
          <AppText variant="tiny" color="textOnAccent" maxFontSizeMultiplier={1}>
            {unread > 9 ? '9+' : String(unread)}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bell: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
});
