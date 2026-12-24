import { ScrollView, StyleSheet } from 'react-native';

import { Chip } from '@/components';
import { spacing } from '@/theme';

export interface ChipOption<K extends string> {
  key: K | null;
  label: string;
}

export interface ChipRowProps<K extends string> {
  options: readonly ChipOption<K>[];
  selected: K | null;
  onSelect: (key: K | null) => void;
}

/** A sideways-scrolling row of filter chips where one is picked; `null` means "All". */
export function ChipRow<K extends string>({
  options,
  selected,
  onSelect,
}: ChipRowProps<K>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {options.map(option => (
        <Chip
          key={option.key ?? 'all'}
          label={option.label}
          selected={option.key === selected}
          onPress={() => onSelect(option.key)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
});
