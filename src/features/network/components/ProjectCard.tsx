import { Bell, MapPin } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Badge, Card, IconTile } from '@/components';
import { colors, radius, spacing } from '@/theme';

import type { Project } from '../api/types';
import { SECTOR_ICONS } from '../constants/network';
import { formatCrore } from '../utils/format';

/** How many needs to list on a card; the rest are on the project screen. */
const NEEDS_SHOWN = 3;

export interface ProjectCardProps {
  project: Project;
  onPress: () => void;
  /** Leave out the company's name, e.g. on that company's own profile. */
  hideCompany?: boolean;
}

/** A project in the All India projects list or on a company profile (designs 37, 38). */
export function ProjectCard({ project, onPress, hideCompany }: ProjectCardProps) {
  const { t } = useTranslation();
  const needs = project.needs
    .slice(0, NEEDS_SHOWN)
    .map(need => t('network.needShort', { count: need.quantity, title: need.title }))
    .join(' · ');

  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.top}>
        <IconTile icon={SECTOR_ICONS[project.sector]} tone="accent" />
        <View style={styles.text}>
          <AppText variant="bodyStrong">{project.name}</AppText>
          <AppText variant="caption" color="textSecondary">
            {hideCompany
              ? project.capacity
              : `${project.capacity} · ${project.companyName}`}
          </AppText>
        </View>
      </View>
      <View style={styles.facts}>
        <View style={styles.place}>
          <MapPin size={14} color={colors.textMuted} />
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {t('network.place', {
              city: project.city,
              state: t(`network.states.${project.state}`),
            })}
          </AppText>
        </View>
        <AppText variant="bodyStrong">{formatCrore(project.valueCrore)}</AppText>
        <Badge
          label={
            project.stage === 'civil'
              ? t('network.stageProgress', {
                  stage: t('network.stages.civil'),
                  percent: project.progress,
                })
              : t(`network.stages.${project.stage}`)
          }
          tone="success"
        />
      </View>
      {needs ? (
        <View style={styles.needs}>
          <Bell size={14} color={colors.accentDark} />
          <AppText variant="caption" style={styles.needsText}>
            <AppText variant="label">{t('network.needsNow')} </AppText>
            {needs}
          </AppText>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  top: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
  },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 1,
  },
  needs: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  needsText: {
    flex: 1,
  },
});
