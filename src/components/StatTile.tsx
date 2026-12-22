import { StyleSheet } from 'react-native';

import { spacing } from '@/theme';

import { AppText } from './AppText';
import { Card } from './Card';

export interface StatTileProps {
  label: string;
  value: string;
}

/** Small card with a caption and a big number, used in rows of three. */
export function StatTile({ label, value }: StatTileProps) {
  return (
    <Card style={styles.tile}>
      <AppText variant="caption" color="textSecondary" numberOfLines={2}>
        {label}
      </AppText>
      <AppText variant="heading" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    gap: spacing.xs,
  },
});
