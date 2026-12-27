import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';

import {
  decideVendorApplication,
  fetchCompanyDashboard,
} from '../api/companyDashboardApi';
import type { VendorDecision } from '../api/types';

export const companyDashboardKeys = {
  all: ['companyDashboard'] as const,
  mine: (userId: string | undefined) => ['companyDashboard', userId] as const,
};

export function useCompanyDashboard() {
  const user = useSessionStore(state => state.user);
  return useQuery({
    queryKey: companyDashboardKeys.mine(user?.id),
    queryFn: () => (user ? fetchCompanyDashboard(user) : null),
    enabled: user !== null,
  });
}

export function useDecideVendorApplication() {
  const queryClient = useQueryClient();
  const userId = useSessionStore(state => state.user?.id);
  return useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: VendorDecision }) =>
      decideVendorApplication(id, decision),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: companyDashboardKeys.mine(userId) }),
  });
}

/**
 * The network company the signed-in account acts for, once LACM has
 * approved and linked it; null until then.
 */
export function useCompanyId() {
  const { data, isPending } = useCompanyDashboard();
  const companyId =
    data?.account.status === 'approved' ? data.account.companyId ?? null : null;
  return { companyId, isPending };
}
