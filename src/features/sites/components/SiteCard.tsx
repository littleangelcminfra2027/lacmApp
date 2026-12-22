import { Building2, UsersRound, Wallet } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Card, IconTile, ProgressBar } from '@/components';
import { colors, spacing } from '@/theme';
import { formatRupeesCompact } from '@/utils/format';

import type { Site } from '../api/types';
import { currentStage, floorsLabel } from '../utils/siteUtils';

export interface SiteCardProps {
  site: Site;
  onPress: () => void;
}

/** One running site on "My sites" (design screen 24). */
export function SiteCard({ site, onPress }: SiteCardProps) {
  const { t } = useTranslation();
  const stage = currentStage(site);

  return (
    <Card onPress={onPress} accessibilityLabel={site.name} style={styles.card}>
      <View style={styles.header}>
        <IconTile icon={Building2} />
        <View style={styles.titles}>
          <AppText variant="subheading" numberOfLines={1}>
            {site.name}
          </AppText>
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {t('sites.cardSubtitle', {
              address: site.address,
              type: t(`sites.workTypes.${site.workType}`),
              floors: floorsLabel(site.floorsAboveGround),
            })}
          </AppText>
        </View>
        <AppText variant="heading" color="primary">
          {t('sites.percent', { value: site.progressPercent })}
        </AppText>
      </View>

      <ProgressBar percent={site.progressPercent} />
      {stage ? (
        <AppText variant="caption" color="textSecondary">
          {t('sites.nowStage', { stage: t(`sites.stages.${stage.key}`) })}
        </AppText>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.fact}>
          <UsersRound size={16} color={colors.textSecondary} />
          <AppText variant="label">
            {t('sites.workersToday', { count: site.workersToday })}
          </AppText>
        </View>
        <View style={styles.fact}>
          <Wallet size={16} color={colors.textSecondary} />
          <AppText variant="label">
            {t('sites.spentThisMonth', {
              amount: formatRupeesCompact(site.spentThisMonth),
            })}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  titles: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
