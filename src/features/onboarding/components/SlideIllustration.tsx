import { Check, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components';
import { colors, radius, shadows, spacing } from '@/theme';

export interface SlideIllustrationProps {
  primaryIcon: LucideIcon;
  secondaryIcon: LucideIcon;
  badge: string;
  /** Height of the drawing; everything in it scales with it. Defaults to the design's 260. */
  height?: number;
}

/** Two overlapping icon tiles and a small "toast", as in the onboarding designs. */
export function SlideIllustration({
  primaryIcon: PrimaryIcon,
  secondaryIcon: SecondaryIcon,
  badge,
  height = DESIGN_HEIGHT,
}: SlideIllustrationProps) {
  // Sizes below are from the 260-high design and shrink with smaller phones.
  const scale = height / DESIGN_HEIGHT;
  const box = (size: number) => ({ width: size * scale, height: size * scale });

  return (
    <View
      style={[styles.canvas, { height }]}
      importantForAccessibility="no-hide-descendants"
    >
      <View
        style={[
          styles.blob,
          box(160),
          { top: -30 * scale, right: -30 * scale, borderRadius: 80 * scale },
        ]}
      />
      <View style={[styles.tile, styles.primaryTile, box(120), { top: 36 * scale }]}>
        <PrimaryIcon size={52 * scale} color={colors.textPrimary} strokeWidth={1.8} />
      </View>
      <View style={[styles.tile, styles.secondaryTile, box(96), { top: 76 * scale }]}>
        <SecondaryIcon size={40 * scale} color={colors.textOnPrimary} strokeWidth={1.8} />
      </View>
      <View style={[styles.badge, { bottom: 28 * scale }]}>
        <Check size={14} color={colors.success} strokeWidth={3} />
        <AppText variant="label" style={styles.badgeText}>
          {badge}
        </AppText>
      </View>
    </View>
  );
}

const DESIGN_HEIGHT = 260;

const styles = StyleSheet.create({
  canvas: {
    borderRadius: radius.xl,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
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
    left: '18%',
    backgroundColor: colors.accent,
  },
  secondaryTile: {
    left: '50%',
    backgroundColor: colors.primary,
  },
  badge: {
    position: 'absolute',
    left: '12%',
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
