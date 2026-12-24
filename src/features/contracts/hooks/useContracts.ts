import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  approveBill,
  fetchBills,
  fetchPayments,
  fetchWorkOrder,
  fetchWorkOrders,
} from '../api/contractsApi';

const contractKeys = {
  all: ['contracts'] as const,
  workOrders: (companyId: string) => ['contracts', 'workOrders', companyId] as const,
  workOrder: (workOrderId: string) => ['contracts', 'workOrder', workOrderId] as const,
  bills: (companyId: string) => ['contracts', 'bills', companyId] as const,
  payments: (companyId: string) => ['contracts', 'payments', companyId] as const,
};

export function useWorkOrders(companyId: string) {
  return useQuery({
    queryKey: contractKeys.workOrders(companyId),
    queryFn: () => fetchWorkOrders(companyId),
  });
}

export function useWorkOrder(workOrderId: string) {
  return useQuery({
    queryKey: contractKeys.workOrder(workOrderId),
    queryFn: () => fetchWorkOrder(workOrderId),
  });
}

/** Pass null while the company isn't known yet; nothing loads until it is. */
export function useBills(companyId: string | null) {
  return useQuery({
    queryKey: contractKeys.bills(companyId ?? ''),
    queryFn: () => fetchBills(companyId ?? ''),
    enabled: companyId !== null,
  });
}

export function usePayments(companyId: string) {
  return useQuery({
    queryKey: contractKeys.payments(companyId),
    queryFn: () => fetchPayments(companyId),
  });
}

export function useApproveBill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approveBill,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contractKeys.all }),
  });
}
