import { Check, Clock } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Card } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';

import type { SiteStage } from '../api/types';

/** A site's stages with a tick for done ones (design screen 25). */
export function StageList({ stages }: { stages: readonly SiteStage[] }) {
  const { t, i18n } = useTranslation();

  const statusText = (stage: SiteStage) => {
    if (stage.status === 'done') {
      return stage.doneOn
        ? t('sites.stageDoneOn', { date: formatShortDate(stage.doneOn, i18n.language) })
        : t('sites.stageDone');
    }
    return stage.status === 'current'
      ? t('sites.stageCurrent')
      : t('sites.stageUpcoming');
  };

  return (
    <Card style={styles.card}>
      {stages.map((stage, index) => {
        const done = stage.status === 'done';
        const current = stage.status === 'current';
        const Icon = done ? Check : Clock;
        return (
          <View
            key={stage.key}
            style={[styles.row, index > 0 && styles.divider]}
            accessible
          >
            <View
              style={[
                styles.icon,
                done && styles.iconDone,
                current && styles.iconCurrent,
              ]}
            >
              <Icon
                size={16}
                color={
                  done ? colors.success : current ? colors.accentDark : colors.textMuted
                }
                strokeWidth={2.5}
              />
            </View>
            <View style={styles.text}>
              <AppText variant="bodyStrong">{t(`sites.stages.${stage.key}`)}</AppText>
              <AppText variant="caption" color={current ? 'accentDark' : 'textSecondary'}>
                {statusText(stage)}
              </AppText>
            </View>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  iconDone: {
    backgroundColor: colors.successSoft,
  },
  iconCurrent: {
    backgroundColor: colors.accentSoft,
  },
  text: {
    flex: 1,
  },
});
