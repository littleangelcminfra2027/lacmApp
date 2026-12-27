import { ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Chip } from '@/components';
import { spacing } from '@/theme';

import { REQUEST_FILTERS, type RequestFilter } from '../constants/provider';

export interface RequestFilterChipsProps {
  value: RequestFilter;
  counts: Record<RequestFilter, number>;
  onChange: (filter: RequestFilter) => void;
}

/** "All · 4", "Jobs · 2" ... above the inbox list. */
export function RequestFilterChips({ value, counts, onChange }: RequestFilterChipsProps) {
  const { t } = useTranslation();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {REQUEST_FILTERS.map(filter => (
        <Chip
          key={filter}
          label={t('provider.filterCount', {
            filter: t(`provider.filters.${filter}`),
            count: counts[filter],
          })}
          selected={filter === value}
          onPress={() => onChange(filter)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // A sideways ScrollView takes any spare height, which stretches the chips on a short list.
  scroll: {
    flexGrow: 0,
  },
  row: {
    gap: spacing.sm,
  },
});
