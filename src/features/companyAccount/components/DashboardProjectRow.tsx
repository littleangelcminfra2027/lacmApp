import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, ProgressBar } from '@/components';
import type { Project } from '@/features/network';
import { spacing } from '@/theme';

export interface DashboardProjectRowProps {
  project: Project;
  onPress: () => void;
}

/** A project on the dashboard: size, open needs and how far along it is. */
export function DashboardProjectRow({ project, onPress }: DashboardProjectRowProps) {
  const { t } = useTranslation();
  const detail = t('companyDashboard.projectDetail', {
    capacity: project.capacity,
    count: project.needs.length,
  });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${project.name}, ${detail}, ${project.progress}%`}
      style={styles.row}
    >
      <View style={styles.top}>
        <View style={styles.flex}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {project.name}
          </AppText>
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {detail}
          </AppText>
        </View>
        <AppText variant="label">{`${project.progress}%`}</AppText>
      </View>
      <ProgressBar percent={project.progress} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
});
