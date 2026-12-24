import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, spacing } from '@/theme';

import {
  CATEGORY_ICONS,
  PURCHASE_CATEGORIES,
  type PurchaseCategory,
} from '../constants/purchases';

export interface CategoryTilesProps {
  value: PurchaseCategory;
  onChange: (category: PurchaseCategory) => void;
}

/** "Browse by category": three tiles a row (design screen 20). */
export function CategoryTiles({ value, onChange }: CategoryTilesProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.grid}>
      {PURCHASE_CATEGORIES.map(category => {
        const Icon = CATEGORY_ICONS[category];
        const selected = category === value;
        return (
          <Pressable
            key={category}
            onPress={() => onChange(category)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={({ pressed }) => [
              styles.tile,
              selected && styles.selected,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.icon}>
              <Icon size={20} color={colors.accentDark} />
            </View>
            <AppText variant="label" align="center" numberOfLines={1}>
              {t(`products.${category}`)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
  },
  tile: {
    width: '31.5%',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: colors.primarySoft,
  },
  pressed: {
    opacity: 0.85,
  },
  icon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.accentSoft,
  },
});
