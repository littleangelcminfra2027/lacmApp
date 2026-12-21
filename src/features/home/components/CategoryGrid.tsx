import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, IconTile } from '@/components';
import { colors, radius, shadows, spacing } from '@/theme';

import type { HomeCategory } from '../constants/categories';

export interface CategoryGridProps {
  categories: readonly HomeCategory[];
  onSelect: (category: HomeCategory) => void;
}

const COLUMNS = 3;

export function CategoryGrid({ categories, onSelect }: CategoryGridProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.grid}>
      {categories.map(category => (
        <Pressable
          key={category.key}
          onPress={() => onSelect(category)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
        >
          <IconTile icon={category.icon} tone={category.tone} size={40} />
          <AppText variant="tiny" align="center" numberOfLines={2}>
            {t(category.labelKey)}
          </AppText>
        </Pressable>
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
    // Three tiles per row with two gaps between them.
    width: `${(100 - 4) / COLUMNS}%`,
    flexGrow: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  pressed: {
    opacity: 0.85,
  },
});
