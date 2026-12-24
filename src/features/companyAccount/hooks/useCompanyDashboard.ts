import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';

import {
  decideVendorApplication,
  fetchCompanyDashboard,
} from '../api/companyDashboardApi';
import type { VendorDecision } from '../api/types';

const dashboardKey = (userId: string | undefined) =>
  ['companyDashboard', userId] as const;

export function useCompanyDashboard() {
  const userId = useSessionStore(state => state.user?.id);
  return useQuery({
    queryKey: dashboardKey(userId),
    queryFn: () => (userId ? fetchCompanyDashboard(userId) : null),
    enabled: userId !== undefined,
  });
}

export function useDecideVendorApplication() {
  const queryClient = useQueryClient();
  const userId = useSessionStore(state => state.user?.id);
  return useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: VendorDecision }) =>
      decideVendorApplication(id, decision),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: dashboardKey(userId) }),
  });
}
