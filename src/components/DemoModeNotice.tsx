import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { DEMO_OTP } from '@/config/constants';
import { isSupabaseConfigured } from '@/config/env';
import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

/** Small gold strip shown while the app has no Supabase keys. */
export function DemoModeNotice() {
  const { t } = useTranslation();
  if (isSupabaseConfigured) {
    return null;
  }
  return (
    <View style={styles.notice}>
      <AppText variant="caption" align="center">
        {t('common.demoBanner', { code: DEMO_OTP })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
});
