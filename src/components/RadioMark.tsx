import { Check } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';

export interface RadioMarkProps {
  selected: boolean;
  /** Gold fill on a green background, as on the selected language tile. */
  tone?: 'primary' | 'accent';
}

/** Round tick shown on the right of selectable cards. */
export function RadioMark({ selected, tone = 'primary' }: RadioMarkProps) {
  const fill = tone === 'accent' ? colors.accent : colors.primary;
  return (
    <View
      style={[styles.circle, selected && { backgroundColor: fill, borderColor: fill }]}
      importantForAccessibility="no"
    >
      {selected ? <Check size={14} color={colors.textOnPrimary} strokeWidth={3} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
