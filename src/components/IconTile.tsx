import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';

type Tone = 'primary' | 'accent' | 'solidPrimary' | 'solidAccent';

export interface IconTileProps {
  icon: LucideIcon;
  tone?: Tone;
  size?: number;
}

const TONES: Record<Tone, { background: string; icon: string }> = {
  primary: { background: colors.primarySoft, icon: colors.primary },
  accent: { background: colors.accentSoft, icon: colors.accentDark },
  solidPrimary: { background: colors.primary, icon: colors.textOnPrimary },
  solidAccent: { background: colors.accent, icon: colors.textPrimary },
};

/** Rounded square with an icon, used on cards, grids and role options. */
export function IconTile({ icon: Icon, tone = 'primary', size = 44 }: IconTileProps) {
  const { background, icon } = TONES[tone];
  return (
    <View
      style={[styles.tile, { width: size, height: size, backgroundColor: background }]}
      importantForAccessibility="no-hide-descendants"
    >
      <Icon size={Math.round(size * 0.5)} color={icon} strokeWidth={2} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
