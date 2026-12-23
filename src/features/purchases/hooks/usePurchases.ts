import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  acceptQuote,
  fetchRequestWithQuotes,
  fetchSuppliers,
  requestQuotes,
} from '../api/purchasesApi';
import type { PurchaseCategory } from '../constants/purchases';
import type { QuoteRequestValues } from '../schemas/quoteRequestSchema';

export const purchaseQueryKeys = {
  suppliers: (category: PurchaseCategory) =>
    ['purchases', 'suppliers', category] as const,
  request: (requestId: string) => ['purchases', 'requests', requestId] as const,
};

export function useSuppliers(category: PurchaseCategory) {
  return useQuery({
    queryKey: purchaseQueryKeys.suppliers(category),
    queryFn: () => fetchSuppliers(category),
  });
}

export function useRequestQuotes() {
  return useMutation({
    mutationFn: ({
      values,
      site,
    }: {
      values: QuoteRequestValues;
      site: { id: string; name: string } | null;
    }) => requestQuotes(values, site),
  });
}

export function useRequestWithQuotes(requestId: string) {
  return useQuery({
    queryKey: purchaseQueryKeys.request(requestId),
    queryFn: () => fetchRequestWithQuotes(requestId),
  });
}

export function useAcceptQuote(requestId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (quoteId: string) => acceptQuote(requestId, quoteId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: purchaseQueryKeys.request(requestId) }),
  });
}
