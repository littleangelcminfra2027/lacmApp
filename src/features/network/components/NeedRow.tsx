import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, IconTile } from '@/components';
import { spacing } from '@/theme';

import type { ProjectNeed } from '../api/types';
import { NEED_ICONS } from '../constants/network';

export interface NeedRowProps {
  need: ProjectNeed;
  /** Shown before the detail, e.g. the project's name on a company profile. */
  context?: string;
}

/** One open requirement: what is needed, details and how many. */
export function NeedRow({ need, context }: NeedRowProps) {
  const { t } = useTranslation();
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={t('network.needLabel', {
        title: need.title,
        detail: need.detail,
        count: need.quantity,
      })}
    >
      <IconTile icon={NEED_ICONS[need.kind]} tone="accent" size={36} />
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {need.title}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {context ? `${context} · ${need.detail}` : need.detail}
        </AppText>
      </View>
      <AppText variant="subheading">{need.quantity}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  text: {
    flex: 1,
  },
});
