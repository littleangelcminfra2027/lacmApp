import { ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Chip } from '@/components';
import { spacing } from '@/theme';

export const NEARBY_DISTANCE_KM = 10;

export interface SearchFilterState {
  nearbyOnly: boolean;
  verifiedOnly: boolean;
  availableTodayOnly: boolean;
}

export interface SearchFilterChipsProps {
  filters: SearchFilterState;
  onChange: (filters: SearchFilterState) => void;
}

export function SearchFilterChips({ filters, onChange }: SearchFilterChipsProps) {
  const { t } = useTranslation();
  const toggle = (key: keyof SearchFilterState) =>
    onChange({ ...filters, [key]: !filters[key] });

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      <Chip
        label={t('search.filterWithin', { km: NEARBY_DISTANCE_KM })}
        selected={filters.nearbyOnly}
        onPress={() => toggle('nearbyOnly')}
      />
      <Chip
        label={t('search.filterVerified')}
        selected={filters.verifiedOnly}
        onPress={() => toggle('verifiedOnly')}
      />
      <Chip
        label={t('search.filterAvailable')}
        selected={filters.availableTodayOnly}
        onPress={() => toggle('availableTodayOnly')}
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
});
