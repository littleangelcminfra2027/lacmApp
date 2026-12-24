import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { colors, gradients, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { GradientView } from './GradientView';
import { OfflineBanner } from './OfflineBanner';

export interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  /** Replaces the title, e.g. the logo and app name on Home. */
  leading?: ReactNode;
  /** Content on the right, e.g. a language pill or bell icon. */
  right?: ReactNode;
  /** Extra content under the title row, e.g. a big heading or search box. */
  children?: ReactNode;
  /** Round the bottom corners, as on Home and the language screen. */
  rounded?: boolean;
}

/** Green gradient app bar used at the top of most screens, with the offline strip under it. */
export function AppHeader({
  title,
  subtitle,
  onBack,
  leading,
  right,
  children,
  rounded,
}: AppHeaderProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <>
      <GradientView
        colors={gradients.primary}
        style={[
          styles.container,
          { paddingTop: insets.top + spacing.sm },
          rounded && styles.rounded,
        ]}
      >
        <View style={styles.row}>
          {onBack ? (
            <Pressable
              onPress={onBack}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
              style={styles.back}
            >
              <ChevronLeft size={24} color={colors.textOnPrimary} />
            </Pressable>
          ) : null}
          <View style={styles.titles}>
            {leading}
            {title ? (
              <AppText variant="subheading" color="textOnPrimary" numberOfLines={1}>
                {title}
              </AppText>
            ) : null}
            {subtitle ? (
              <AppText
                variant="caption"
                color="textOnPrimary"
                style={styles.subtitle}
                numberOfLines={1}
              >
                {subtitle}
              </AppText>
            ) : null}
          </View>
          {right}
        </View>
        {children}
      </GradientView>
      <OfflineBanner />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  rounded: {
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    paddingBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 40,
    gap: spacing.sm,
  },
  back: {
    marginLeft: -spacing.xs,
  },
  titles: {
    flex: 1,
  },
  subtitle: {
    opacity: 0.85,
  },
});
