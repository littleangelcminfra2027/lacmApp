import { ClipboardList, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  EmptyState,
  Screen,
  SkeletonList,
  TopTabs,
  type TopTab,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';

import type { JobApplicant, JobStatus } from '../api/types';
import { JobCard } from '../components/JobCard';
import { useHireApplicant, useMyJobs } from '../hooks/useJobs';

type Props = RootStackScreenProps<'MyJobs'>;

const STATUSES: readonly JobStatus[] = ['open', 'inProgress', 'completed'];

/** "My jobs" (design screen 23): posted jobs by status, with who applied. */
export function MyJobsScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const jobs = useMyJobs();
  const hire = useHireApplicant();
  const [status, setStatus] = useState<JobStatus>('open');

  const allJobs = jobs.data ?? [];
  const visibleJobs = allJobs.filter(job => job.status === status);
  const tabs: TopTab<JobStatus>[] = STATUSES.map(key => ({
    key,
    label: t(`jobs.tabs.${key}`, {
      count: allJobs.filter(job => job.status === key).length,
    }),
  }));

  const postJob = () => navigation.navigate('Main', { screen: 'PostJob' });

  const refresh = () => {
    void jobs.refetch();
  };

  const hireApplicant = (jobId: string, applicant: JobApplicant) => {
    hire.mutate(
      { jobId, workerId: applicant.workerId },
      {
        onSuccess: () =>
          navigation.navigate('WorkerHired', { jobId, workerId: applicant.workerId }),
        onError: () => Alert.alert(t('jobs.hireFailed')),
      },
    );
  };

  return (
    <Screen
      edges={['bottom']}
      header={
        <>
          <AppHeader
            title={t('jobs.myJobsTitle')}
            onBack={navigation.goBack}
            right={
              <Pressable
                onPress={postJob}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={t('jobs.postTitle')}
              >
                <Plus size={26} color={colors.textOnPrimary} />
              </Pressable>
            }
          />
          <TopTabs tabs={tabs} activeKey={status} onChange={setStatus} />
        </>
      }
    >
      {jobs.isPending ? (
        <SkeletonList />
      ) : jobs.isError ? (
        <EmptyState
          icon={ClipboardList}
          title={t('errors.generic')}
          actionLabel={t('common.retry')}
          onAction={refresh}
        />
      ) : (
        <FlatList
          data={visibleJobs}
          keyExtractor={job => job.id}
          contentContainerStyle={visibleJobs.length > 0 ? styles.list : styles.empty}
          refreshControl={
            <RefreshControl
              refreshing={jobs.isRefetching}
              onRefresh={refresh}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item, index }) => (
            <AnimatedListItem index={index}>
              <JobCard
                job={item}
                onHire={applicant => hireApplicant(item.id, applicant)}
                hiringWorkerId={
                  hire.isPending && hire.variables.jobId === item.id
                    ? hire.variables.workerId
                    : undefined
                }
                onOpenWorker={workerId =>
                  navigation.navigate('WorkerProfile', { workerId })
                }
              />
            </AnimatedListItem>
          )}
          ListEmptyComponent={
            <EmptyState
              icon={ClipboardList}
              title={t(`jobs.empty.${status}`)}
              body={t('jobs.emptyBody')}
              actionLabel={t('jobs.postTitle')}
              onAction={postJob}
            />
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  empty: {
    flexGrow: 1,
  },
});
