import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, IconTile } from '@/components';
import { colors, spacing } from '@/theme';

export interface SettingsRowProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  /** Shown on the right, e.g. the current language or a Switch. */
  value?: ReactNode;
  onPress?: () => void;
}

export function SettingsRow({ icon, title, subtitle, value, onPress }: SettingsRowProps) {
  const content = (
    <>
      <IconTile icon={icon} size={36} />
      <View style={styles.text}>
        <AppText variant="bodyStrong">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {value}
      {onPress ? <ChevronRight size={18} color={colors.textMuted} /> : null}
    </>
  );

  if (!onPress) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  text: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});
