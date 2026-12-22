import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';

import { addSite, fetchMySites } from '../api/sitesApi';
import type { AddSiteValues } from '../schemas/addSiteSchema';

export const siteQueryKeys = {
  all: ['sites'] as const,
  mine: (userId: string) => [...siteQueryKeys.all, 'mine', userId] as const,
};

function useMySitesQueryOptions() {
  const userId = useSessionStore(state => state.user?.id ?? '');
  return {
    queryKey: siteQueryKeys.mine(userId),
    queryFn: () => fetchMySites(userId),
    enabled: userId !== '',
  };
}

export function useMySites() {
  return useQuery(useMySitesQueryOptions());
}

/** One of the user's sites, read from the cached My sites list. */
export function useMySite(siteId: string) {
  return useQuery({
    ...useMySitesQueryOptions(),
    select: sites => sites.find(site => site.id === siteId),
  });
}

export function useAddSite() {
  const userId = useSessionStore(state => state.user?.id);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: AddSiteValues) => {
      if (!userId) {
        throw new Error('Sign in to add a site');
      }
      return addSite(userId, values);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: siteQueryKeys.all }),
  });
}
