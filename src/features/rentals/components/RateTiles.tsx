import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, shadows, spacing } from '@/theme';
import { formatRupees } from '@/utils/format';

import { RATE_UNITS, type RateUnit } from '../constants/rentals';

export interface RateTilesProps {
  rates: Record<RateUnit, number | null>;
  /** Pass to make the tiles a choice; leave out to only show the rates. */
  value?: RateUnit;
  onChange?: (unit: RateUnit) => void;
}

/** Per hour / per day / per trip rates, as on design screens 18 and 19. */
export function RateTiles({ rates, value, onChange }: RateTilesProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.row} accessibilityRole={onChange ? 'radiogroup' : undefined}>
      {RATE_UNITS.map(unit => {
        const rate = rates[unit];
        const selected = unit === value;
        const offered = rate !== null;
        return (
          <Pressable
            key={unit}
            disabled={!onChange || !offered}
            onPress={() => onChange?.(unit)}
            accessibilityRole={onChange ? 'radio' : undefined}
            accessibilityState={
              onChange ? { checked: selected, disabled: !offered } : undefined
            }
            style={[styles.tile, selected && styles.selected]}
          >
            <AppText variant="caption" color="textSecondary">
              {t(`rentals.per.${unit}`)}
            </AppText>
            <AppText
              variant={offered ? 'subheading' : 'label'}
              color={offered ? 'textPrimary' : 'textMuted'}
            >
              {offered ? formatRupees(rate) : t('rentals.notOffered')}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xxs,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.transparent,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
});
