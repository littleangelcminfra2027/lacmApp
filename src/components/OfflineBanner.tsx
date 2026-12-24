import { WifiOff } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { useIsOnline } from '@/hooks/useIsOnline';
import { refreshConnection } from '@/services/network';
import { colors, motion, spacing } from '@/theme';

import { AppText } from './AppText';

/** Yellow strip under the header while the phone is offline (design 88). */
export function OfflineBanner() {
  const { t } = useTranslation();
  const online = useIsOnline();
  if (online) {
    return null;
  }
  return (
    <Animated.View
      entering={motion.fadeIn}
      exiting={motion.exit}
      style={styles.banner}
      accessibilityRole="alert"
    >
      <WifiOff size={16} color={colors.warning} />
      <AppText variant="label" style={styles.text}>
        {t('offline.message')}
      </AppText>
      <Pressable
        onPress={() => {
          refreshConnection().catch(() => {
            // Still offline; the banner stays.
          });
        }}
        hitSlop={8}
        accessibilityRole="button"
      >
        <AppText variant="label" style={styles.retry}>
          {t('common.retry')}
        </AppText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.warningSoft,
  },
  text: {
    flex: 1,
  },
  retry: {
    textDecorationLine: 'underline',
  },
});
