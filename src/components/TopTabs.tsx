import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

import { AppText } from './AppText';

export interface TopTab<T extends string> {
  key: T;
  label: string;
}

export interface TopTabsProps<T extends string> {
  tabs: readonly TopTab<T>[];
  activeKey: T;
  onChange: (key: T) => void;
}

/** White strip of text tabs under a header, with a green line under the active one. */
export function TopTabs<T extends string>({
  tabs,
  activeKey,
  onChange,
}: TopTabsProps<T>) {
  return (
    <View style={styles.strip}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        accessibilityRole="tablist"
      >
        {tabs.map(tab => {
          const active = tab.key === activeKey;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onChange(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.tab, active && styles.active]}
            >
              <AppText variant="label" color={active ? 'primary' : 'textSecondary'}>
                {tab.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  row: {
    paddingHorizontal: spacing.sm,
  },
  tab: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 3,
    borderBottomColor: colors.transparent,
  },
  active: {
    borderBottomColor: colors.primary,
  },
});
