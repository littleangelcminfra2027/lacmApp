import { useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, IconTile } from '@/components';
import { colors, radius, shadows, spacing } from '@/theme';

import type { HomeCategory } from '../constants/categories';

export interface CategoryGridProps {
  categories: readonly HomeCategory[];
  onSelect: (category: HomeCategory) => void;
}

const COLUMNS = 3;
const GAP = spacing.sm;

export function CategoryGrid({ categories, onSelect }: CategoryGridProps) {
  const { t } = useTranslation();
  // Tiles get a fixed width from the measured row, so a short last row keeps
  // the same tile size instead of stretching.
  const [tileWidth, setTileWidth] = useState(0);

  const handleLayout = (event: LayoutChangeEvent) => {
    const rowWidth = event.nativeEvent.layout.width;
    setTileWidth((rowWidth - GAP * (COLUMNS - 1)) / COLUMNS);
  };

  return (
    <View style={styles.grid} onLayout={handleLayout}>
      {categories.map(category => (
        <Pressable
          key={category.key}
          onPress={() => onSelect(category)}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.tile,
            { width: tileWidth },
            pressed && styles.pressed,
          ]}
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
    gap: GAP,
  },
  tile: {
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
