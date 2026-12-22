import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';
import { requirePhone } from '@/types/user';

import { fetchMyJobs, hireApplicant, postJob } from '../api/jobsApi';
import type { PostJobValues } from '../schemas/postJobSchema';

export const jobQueryKeys = {
  all: ['jobs'] as const,
  mine: (customerId: string) => [...jobQueryKeys.all, 'mine', customerId] as const,
};

function useMyJobsQueryOptions() {
  const userId = useSessionStore(state => state.user?.id ?? '');
  return {
    queryKey: jobQueryKeys.mine(userId),
    queryFn: () => fetchMyJobs(userId),
    enabled: userId !== '',
  };
}

export function useMyJobs() {
  return useQuery(useMyJobsQueryOptions());
}

/** One of the user's jobs, read from the cached My jobs list. */
export function useMyJob(jobId: string) {
  return useQuery({
    ...useMyJobsQueryOptions(),
    select: jobs => jobs.find(job => job.id === jobId),
  });
}

export function usePostJob() {
  const user = useSessionStore(state => state.user);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: PostJobValues) => {
      if (!user) {
        throw new Error('Sign in to post a job');
      }
      return postJob(user.id, requirePhone(user), values);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: jobQueryKeys.all }),
  });
}

export function useHireApplicant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, workerId }: { jobId: string; workerId: string }) =>
      hireApplicant(jobId, workerId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: jobQueryKeys.all }),
  });
}
