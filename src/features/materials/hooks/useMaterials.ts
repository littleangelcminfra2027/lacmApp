import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  addMaterialReceipt,
  fetchMaterialReceipts,
  fetchMaterialUsage,
} from '../api/materialsApi';
import type { MaterialReceiptValues } from '../schemas/materialReceiptSchema';

export const materialQueryKeys = {
  site: (siteId: string) => ['materials', siteId] as const,
  receipts: (siteId: string) => [...materialQueryKeys.site(siteId), 'receipts'] as const,
  usage: (siteId: string) => [...materialQueryKeys.site(siteId), 'usage'] as const,
};

export function useMaterialReceipts(siteId: string) {
  return useQuery({
    queryKey: materialQueryKeys.receipts(siteId),
    queryFn: () => fetchMaterialReceipts(siteId),
  });
}

export function useMaterialUsage(siteId: string) {
  return useQuery({
    queryKey: materialQueryKeys.usage(siteId),
    queryFn: () => fetchMaterialUsage(siteId),
  });
}

export function useAddMaterialReceipt(siteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: MaterialReceiptValues) => addMaterialReceipt(siteId, values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: materialQueryKeys.site(siteId) }),
  });
}
