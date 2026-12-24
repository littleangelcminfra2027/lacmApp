import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { daysFromToday, formatShortDate } from '@/utils/date';

export interface DayChipProps {
  /** ISO date of the messages that follow. */
  date: string;
}

/** "Today", "Yesterday" or a date between the days of a conversation. */
export function DayChip({ date }: DayChipProps) {
  const { t, i18n } = useTranslation();
  const days = daysFromToday(date);
  const label =
    days === 0
      ? t('chat.today')
      : days === -1
      ? t('common.ago.yesterday')
      : formatShortDate(date, i18n.language);

  return (
    <View style={styles.row}>
      <View style={styles.chip}>
        <AppText variant="label" color="textSecondary">
          {label}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
  },
});
