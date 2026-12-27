import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';

import {
  acceptQuote,
  fetchMyRequests,
  fetchRequestWithQuotes,
  fetchSuppliers,
  requestQuotes,
} from '../api/purchasesApi';
import type { PurchaseCategory } from '../constants/purchases';
import type { QuoteRequestValues } from '../schemas/quoteRequestSchema';

export const purchaseQueryKeys = {
  suppliers: (category: PurchaseCategory) =>
    ['purchases', 'suppliers', category] as const,
  requests: (customerId: string) => ['purchases', 'requests', customerId] as const,
  request: (customerId: string, requestId: string) =>
    ['purchases', 'requests', customerId, requestId] as const,
};

function useCustomerId(): string {
  return useSessionStore(state => state.user?.id ?? '');
}

export function useSuppliers(category: PurchaseCategory) {
  return useQuery({
    queryKey: purchaseQueryKeys.suppliers(category),
    queryFn: () => fetchSuppliers(category),
  });
}

/** The signed-in customer's quote requests and orders, newest first. */
export function useMyRequests() {
  const customerId = useCustomerId();
  return useQuery({
    queryKey: purchaseQueryKeys.requests(customerId),
    queryFn: () => fetchMyRequests(customerId),
    enabled: customerId !== '',
  });
}

export function useRequestQuotes() {
  const customerId = useCustomerId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      values,
      site,
    }: {
      values: QuoteRequestValues;
      site: { id: string; name: string } | null;
    }) => {
      if (!customerId) {
        throw new Error('Sign in to ask for quotes');
      }
      return requestQuotes(customerId, values, site);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: purchaseQueryKeys.requests(customerId) }),
  });
}

export function useRequestWithQuotes(requestId: string) {
  const customerId = useCustomerId();
  return useQuery({
    queryKey: purchaseQueryKeys.request(customerId, requestId),
    queryFn: () => fetchRequestWithQuotes(customerId, requestId),
    enabled: customerId !== '',
  });
}

export function useAcceptQuote(requestId: string) {
  const customerId = useCustomerId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (quoteId: string) => acceptQuote(customerId, requestId, quoteId),
    // Covers this request as well as the list it is in.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: purchaseQueryKeys.requests(customerId) }),
  });
}
