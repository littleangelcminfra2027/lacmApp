import { SlidersHorizontal } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Chip } from '@/components';
import { colors, radius, spacing } from '@/theme';

import { NEARBY_DISTANCE_KM, type SearchFilters } from '../constants/filters';
import { activeFilterCount } from '../utils/activeFilters';

export interface SearchFilterChipsProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  onOpenFilters: () => void;
}

/** Quick filters under the search box, and the way into all filters. */
export function SearchFilterChips({
  filters,
  onChange,
  onOpenFilters,
}: SearchFilterChipsProps) {
  const { t } = useTranslation();
  const count = activeFilterCount(filters);
  const nearby = filters.maxDistanceKm === NEARBY_DISTANCE_KM;
  const filtersLabel =
    count > 0 ? t('search.filtersCount', { count }) : t('search.filters');

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      <Pressable
        onPress={onOpenFilters}
        accessibilityRole="button"
        accessibilityLabel={filtersLabel}
        style={[styles.filters, count > 0 && styles.filtersActive]}
      >
        <SlidersHorizontal
          size={16}
          color={count > 0 ? colors.textOnPrimary : colors.primary}
        />
        <AppText variant="label" color={count > 0 ? 'textOnPrimary' : 'primary'}>
          {filtersLabel}
        </AppText>
      </Pressable>
      <Chip
        label={t('search.filterWithin', { km: NEARBY_DISTANCE_KM })}
        selected={nearby}
        onPress={() =>
          onChange({ ...filters, maxDistanceKm: nearby ? null : NEARBY_DISTANCE_KM })
        }
      />
      <Chip
        label={t('search.filterVerified')}
        selected={filters.verifiedOnly}
        onPress={() => onChange({ ...filters, verifiedOnly: !filters.verifiedOnly })}
      />
      <Chip
        label={t('search.filterAvailable')}
        selected={filters.availableTodayOnly}
        onPress={() =>
          onChange({ ...filters, availableTodayOnly: !filters.availableTodayOnly })
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    minHeight: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  filtersActive: {
    backgroundColor: colors.primary,
  },
});
