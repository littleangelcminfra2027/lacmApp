import { Check, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components';
import { colors, radius, shadows, spacing } from '@/theme';

export interface SlideIllustrationProps {
  primaryIcon: LucideIcon;
  secondaryIcon: LucideIcon;
  badge: string;
}

/** Two overlapping icon tiles and a small "toast", as in the onboarding designs. */
export function SlideIllustration({
  primaryIcon: PrimaryIcon,
  secondaryIcon: SecondaryIcon,
  badge,
}: SlideIllustrationProps) {
  return (
    <View style={styles.canvas} importantForAccessibility="no-hide-descendants">
      <View style={styles.blob} />
      <View style={[styles.tile, styles.primaryTile]}>
        <PrimaryIcon size={52} color={colors.textPrimary} strokeWidth={1.8} />
      </View>
      <View style={[styles.tile, styles.secondaryTile]}>
        <SecondaryIcon size={40} color={colors.textOnPrimary} strokeWidth={1.8} />
      </View>
      <View style={styles.badge}>
        <Check size={14} color={colors.success} strokeWidth={3} />
        <AppText variant="label" style={styles.badgeText}>
          {badge}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    height: 260,
    borderRadius: radius.xl,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.accentSoft,
  },
  tile: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.xl,
    ...shadows.raised,
  },
  primaryTile: {
    top: 36,
    left: '18%',
    width: 120,
    height: 120,
    backgroundColor: colors.accent,
  },
  secondaryTile: {
    top: 76,
    left: '50%',
    width: 96,
    height: 96,
    backgroundColor: colors.primary,
  },
  badge: {
    position: 'absolute',
    left: '12%',
    bottom: 28,
    maxWidth: '70%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  badgeText: {
    flexShrink: 1,
  },
});
