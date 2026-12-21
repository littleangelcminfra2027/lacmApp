import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { IconTile } from './IconTile';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Centered message for empty lists, errors and screens still to come. */
export function EmptyState({
  icon,
  title,
  body,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <IconTile icon={icon} size={64} />
      <AppText variant="subheading" align="center">
        {title}
      </AppText>
      {body ? (
        <AppText color="textSecondary" align="center">
          {body}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="accent"
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xxl,
  },
  action: {
    alignSelf: 'stretch',
    marginTop: spacing.sm,
  },
});
