import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { AppText, Card } from '@/components';
import { colors, spacing } from '@/theme';

export interface OptionTileProps {
  icon: LucideIcon;
  label: string;
  selected: boolean;
  onPress: () => void;
}

/** A tappable tile with an icon, used for "I am applying as" and "What do you supply?". */
export function OptionTile({ icon: Icon, label, selected, onPress }: OptionTileProps) {
  return (
    <Card
      onPress={onPress}
      selected={selected}
      style={styles.tile}
      accessibilityLabel={label}
    >
      <Icon size={20} color={selected ? colors.primary : colors.textSecondary} />
      <AppText
        variant="label"
        color={selected ? 'primary' : 'textPrimary'}
        style={styles.label}
      >
        {label}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 64,
  },
  label: {
    flex: 1,
  },
});
