import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { AppText, IconTile } from '@/components';
import { spacing } from '@/theme';

export interface QuickActionProps {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}

/** One of the round shortcuts under the dashboard counts. */
export function QuickAction({ icon, label, onPress }: QuickActionProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.action}
    >
      <IconTile icon={icon} size={52} />
      <AppText variant="tiny" align="center" numberOfLines={2}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
});
