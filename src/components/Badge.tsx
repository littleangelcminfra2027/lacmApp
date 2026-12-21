import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing, type ColorName } from '@/theme';

import { AppText } from './AppText';

type Tone = 'success' | 'accent' | 'neutral';

const TONES: Record<Tone, { background: string; text: ColorName }> = {
  success: { background: colors.successSoft, text: 'success' },
  accent: { background: colors.accentSoft, text: 'accentDark' },
  neutral: { background: colors.background, text: 'textSecondary' },
};

export interface BadgeProps {
  label: string;
  tone?: Tone;
  icon?: LucideIcon;
}

/** Small rounded label, e.g. "Verified" or a skill tag. */
export function Badge({ label, tone = 'neutral', icon: Icon }: BadgeProps) {
  const { background, text } = TONES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      {Icon ? <Icon size={12} color={colors[text]} strokeWidth={2.5} /> : null}
      <AppText variant="tiny" color={text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
  },
});
