import { ChevronRight, Zap } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, GradientView } from '@/components';
import { colors, gradients, radius, spacing } from '@/theme';

export function UrgentHireBanner({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <GradientView
        colors={gradients.accent}
        direction="horizontal"
        style={styles.banner}
      >
        <View style={styles.icon}>
          <Zap size={20} color={colors.textPrimary} />
        </View>
        <View style={styles.text}>
          <AppText variant="bodyStrong">{t('home.urgentTitle')}</AppText>
          <AppText variant="caption">{t('home.urgentBody')}</AppText>
        </View>
        <ChevronRight size={20} color={colors.textPrimary} />
      </GradientView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  text: {
    flex: 1,
  },
});
