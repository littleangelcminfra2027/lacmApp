import { Image as ImageIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, IconTile } from '@/components';
import { spacing } from '@/theme';

/**
 * The worker's past work, three to a row. Photos aren't uploaded yet, so each
 * tile shows an image icon with the work's name.
 */
export function WorkPhotoGrid({ items }: { items: readonly string[] }) {
  return (
    <View style={styles.grid}>
      {items.map(item => (
        <Card key={item} style={styles.tile} accessibilityLabel={item}>
          <IconTile icon={ImageIcon} size={36} />
          <AppText variant="tiny" align="center">
            {item}
          </AppText>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
  },
});
