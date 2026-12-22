import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, spacing, type ColorName } from '@/theme';

import { ATTENDANCE_MARKS, type AttendanceMark } from '../constants/labour';

const TONES: Record<AttendanceMark, { background: string; text: ColorName }> = {
  present: { background: colors.successSoft, text: 'success' },
  half: { background: colors.accentSoft, text: 'accentDark' },
  absent: { background: colors.dangerSoft, text: 'danger' },
};

/** Three coloured tiles: how many are present, on half-day and absent. */
export function AttendanceCounts({ counts }: { counts: Record<AttendanceMark, number> }) {
  const { t } = useTranslation();

  return (
    <View style={styles.row}>
      {ATTENDANCE_MARKS.map(mark => (
        <View
          key={mark}
          style={[styles.tile, { backgroundColor: TONES[mark].background }]}
          accessible
        >
          <AppText variant="heading" color={TONES[mark].text}>
            {counts[mark]}
          </AppText>
          <AppText variant="label" color={TONES[mark].text}>
            {t(`labour.counts.${mark}`)}
          </AppText>
        </View>
      ))}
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
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
});
