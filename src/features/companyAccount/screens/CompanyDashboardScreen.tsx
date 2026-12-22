import {
  Building2,
  ClipboardCheck,
  FileSignature,
  IndianRupee,
  Plus,
  Upload,
} from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppText,
  Card,
  EmptyState,
  LoadingView,
  Screen,
  SectionHeader,
  StatTile,
} from '@/components';
import { pendingBillsTotal, useBills } from '@/features/contracts';
import { useCompany } from '@/features/network';
import type { MainTabScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';
import { formatRupeesCompact } from '@/utils/format';

import type { CompanyDashboard } from '../api/types';
import { DashboardHeader } from '../components/DashboardHeader';
import { DashboardProjectRow } from '../components/DashboardProjectRow';
import { QuickAction } from '../components/QuickAction';
import { VendorApplicationCard } from '../components/VendorApplicationCard';
import {
  useCompanyDashboard,
  useDecideVendorApplication,
} from '../hooks/useCompanyDashboard';

type Props = MainTabScreenProps<'Home'>;

/** Projects shown on the dashboard before "See all". */
const DASHBOARD_PROJECTS = 3;

/** The company's home tab (design 46). */
export function CompanyDashboardScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { data: dashboard, isPending } = useCompanyDashboard();

  const header = (
    <DashboardHeader
      account={dashboard?.account}
      onNotificationsPress={() => navigation.navigate('Notifications')}
    />
  );

  if (isPending) {
    return <LoadingView />;
  }
  if (!dashboard) {
    return (
      <Screen edges={[]} header={header}>
        <EmptyState
          icon={Building2}
          title={t('companyDashboard.noAccount')}
          body={t('companyDashboard.noAccountHint')}
        />
      </Screen>
    );
  }
  const { companyId, status } = dashboard.account;
  if (status !== 'approved' || !companyId) {
    return (
      <Screen edges={[]} header={header}>
        <EmptyState
          icon={ClipboardCheck}
          title={t(
            status === 'rejected'
              ? 'companyDashboard.rejectedTitle'
              : 'companyDashboard.reviewTitle',
          )}
          body={t(
            status === 'rejected'
              ? 'companyDashboard.rejectedBody'
              : 'companyDashboard.reviewBody',
          )}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll edges={[]} header={header} contentStyle={styles.content}>
      <ApprovedDashboard
        companyId={companyId}
        dashboard={dashboard}
        navigation={navigation}
      />
    </Screen>
  );
}

interface ApprovedDashboardProps {
  companyId: string;
  dashboard: CompanyDashboard;
  navigation: Props['navigation'];
}

function ApprovedDashboard({ companyId, dashboard, navigation }: ApprovedDashboardProps) {
  const { t } = useTranslation();
  const { data: detail } = useCompany(companyId);
  const { data: bills } = useBills(companyId);
  const decide = useDecideVendorApplication();

  const projects = detail?.projects ?? [];
  const openNeeds = projects.reduce((sum, project) => sum + project.needs.length, 0);
  const applications = dashboard.vendorApplications;
  const openCompanyPage = () => navigation.navigate('CompanyProfile', { companyId });

  return (
    <>
      <View style={styles.stats}>
        <View style={styles.statRow}>
          <StatTile
            label={t('companyDashboard.activeProjects')}
            value={String(projects.length)}
          />
          <StatTile
            label={t('companyDashboard.openRequirements')}
            value={String(openNeeds)}
          />
        </View>
        <View style={styles.statRow}>
          <StatTile
            label={t('companyDashboard.registeredVendors')}
            value={detail ? String(detail.company.vendorCount) : '–'}
          />
          <StatTile
            label={t('companyDashboard.billsToApprove')}
            value={bills ? formatRupeesCompact(pendingBillsTotal(bills)) : '–'}
          />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="subheading" accessibilityRole="header">
          {t('companyDashboard.quickActions')}
        </AppText>
        <View style={styles.actions}>
          <QuickAction
            icon={Plus}
            label={t('companyDashboard.actions.postRequirement')}
            onPress={() => navigation.navigate('PostJob')}
          />
          <QuickAction
            icon={Upload}
            label={t('companyDashboard.actions.uploadTender')}
            onPress={() => navigation.navigate('UploadTender', { companyId })}
          />
          <QuickAction
            icon={FileSignature}
            label={t('companyDashboard.actions.contracts')}
            onPress={() => navigation.navigate('Contracts', { companyId })}
          />
          <QuickAction
            icon={IndianRupee}
            label={t('companyDashboard.actions.billing')}
            onPress={() => navigation.navigate('Billing', { companyId })}
          />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader
          title={t('companyDashboard.projects')}
          onSeeAll={openCompanyPage}
        />
        <Card>
          {projects.length > 0 ? (
            projects
              .slice(0, DASHBOARD_PROJECTS)
              .map(project => (
                <DashboardProjectRow
                  key={project.id}
                  project={project}
                  onPress={() =>
                    navigation.navigate('ProjectDetail', { projectId: project.id })
                  }
                />
              ))
          ) : (
            <AppText variant="caption" color="textSecondary">
              {t('companyDashboard.noProjects')}
            </AppText>
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader
          title={t('companyDashboard.vendorApplications')}
          hint={
            applications.length > 0
              ? t('companyDashboard.newCount', { count: applications.length })
              : undefined
          }
        />
        {applications.length > 0 ? (
          applications.map((application, index) => (
            <AnimatedListItem key={application.id} index={index}>
              <VendorApplicationCard
                application={application}
                busy={decide.isPending && decide.variables.id === application.id}
                onDecline={() =>
                  decide.mutate({ id: application.id, decision: 'declined' })
                }
                onShortlist={() =>
                  decide.mutate({ id: application.id, decision: 'shortlisted' })
                }
              />
            </AnimatedListItem>
          ))
        ) : (
          <AppText variant="caption" color="textSecondary">
            {t('companyDashboard.noApplications')}
          </AppText>
        )}
        {decide.isError ? (
          <AppText variant="caption" color="danger">
            {t('companyDashboard.decisionFailed')}
          </AppText>
        ) : null}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  stats: {
    gap: spacing.sm,
  },
  statRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  section: {
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
