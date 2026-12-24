import { ClipboardCheck, Map as MapIcon } from 'lucide-react-native';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  Card,
  EmptyState,
  Screen,
  SkeletonList,
} from '@/components';
import { useCompany } from '@/features/network';
import type { MainTabScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';

import { DashboardProjectRow } from '../components/DashboardProjectRow';
import { useCompanyId } from '../hooks/useCompanyDashboard';

type Props = MainTabScreenProps<'Search'>;

/** The company's Projects tab: every project with its progress and open needs. */
export function CompanyProjectsScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { companyId, isPending } = useCompanyId();
  const { data: detail, isPending: projectsPending } = useCompany(companyId ?? '');
  const header = <AppHeader title={t('companyTabs.projects')} />;

  if (isPending || (companyId && projectsPending)) {
    return (
      <Screen edges={[]} header={header}>
        <SkeletonList />
      </Screen>
    );
  }
  if (!companyId) {
    return (
      <Screen edges={[]} header={header}>
        <EmptyState
          icon={ClipboardCheck}
          title={t('companyDashboard.reviewTitle')}
          body={t('companyDashboard.reviewBody')}
        />
      </Screen>
    );
  }
  const projects = detail?.projects ?? [];

  return (
    <Screen scroll edges={[]} header={header} contentStyle={styles.content}>
      {projects.length > 0 ? (
        projects.map((project, index) => (
          <AnimatedListItem key={project.id} index={index}>
            <Card>
              <DashboardProjectRow
                project={project}
                onPress={() =>
                  navigation.navigate('ProjectDetail', { projectId: project.id })
                }
              />
            </Card>
          </AnimatedListItem>
        ))
      ) : (
        <EmptyState icon={MapIcon} title={t('companyDashboard.noProjects')} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
});
