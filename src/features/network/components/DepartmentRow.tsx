import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Card, IconTile } from '@/components';
import { colors, spacing } from '@/theme';

export interface DepartmentRowProps {
  icon: LucideIcon;
  title: string;
  description: string;
  /** e.g. "3 companies", or a "Coming soon" label. */
  badge?: string;
  /** Leave out for a department that can't be opened yet. */
  onPress?: () => void;
}

/** One department on the "All departments" screen (design 35). */
export function DepartmentRow({
  icon,
  title,
  description,
  badge,
  onPress,
}: DepartmentRowProps) {
  return (
    <Card onPress={onPress} style={styles.card} accessibilityLabel={title}>
      <IconTile icon={icon} />
      <View style={styles.text}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="caption" color="textSecondary">
          {description}
        </AppText>
        {badge ? (
          <View style={styles.badge}>
            <Badge label={badge} tone="accent" />
          </View>
        ) : null}
      </View>
      {onPress ? <ChevronRight size={20} color={colors.textMuted} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  badge: {
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
});
