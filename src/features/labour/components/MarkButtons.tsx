import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, spacing, type ColorName } from '@/theme';

import { ATTENDANCE_MARKS, type AttendanceMark } from '../constants/labour';

const SELECTED_STYLE: Record<AttendanceMark, { background: string; text: ColorName }> = {
  present: { background: colors.primary, text: 'textOnPrimary' },
  half: { background: colors.accentDark, text: 'textOnPrimary' },
  absent: { background: colors.danger, text: 'textOnPrimary' },
};

export interface MarkButtonsProps {
  value: AttendanceMark | undefined;
  onChange: (mark: AttendanceMark) => void;
  /** Worker's name, so screen readers say whose attendance this is. */
  accessibilityLabel: string;
}

/** Present / Half / Absent buttons for one worker on one day. */
export function MarkButtons({ value, onChange, accessibilityLabel }: MarkButtonsProps) {
  const { t } = useTranslation();

  return (
    <View
      style={styles.row}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
    >
      {ATTENDANCE_MARKS.map(mark => {
        const selected = mark === value;
        const selectedStyle = SELECTED_STYLE[mark];
        return (
          <Pressable
            key={mark}
            onPress={() => onChange(mark)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            style={[
              styles.button,
              selected && {
                backgroundColor: selectedStyle.background,
                borderColor: selectedStyle.background,
              },
            ]}
          >
            <AppText
              variant="label"
              color={selected ? selectedStyle.text : 'textPrimary'}
            >
              {t(`labour.marks.${mark}`)}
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
  button: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
});
