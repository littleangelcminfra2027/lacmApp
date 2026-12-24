import { Hammer } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, IconTile } from '@/components';
import { colors, spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';

import type { ChatJobTopic } from '../api/types';

export interface ChatJobBarProps {
  job: ChatJobTopic;
  onViewJob: () => void;
}

/** The job a chat is about, under the header. */
export function ChatJobBar({ job, onViewJob }: ChatJobBarProps) {
  const { t, i18n } = useTranslation();
  return (
    <View style={styles.bar}>
      <IconTile icon={Hammer} tone="accent" size={36} />
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {job.title}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {t('chat.jobMeta', {
            area: job.area,
            date: formatShortDate(job.startDate, i18n.language),
          })}
        </AppText>
      </View>
      <Pressable onPress={onViewJob} accessibilityRole="button" hitSlop={8}>
        <AppText variant="label" color="primary">
          {t('chat.viewJob')}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  text: {
    flex: 1,
  },
});
