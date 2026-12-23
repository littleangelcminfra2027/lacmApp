import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchEarnings,
  fetchRequests,
  remindPayment,
  respondToRequest,
  sendQuote,
} from '../api/providerApi';
import type { SentQuote } from '../api/types';

export const providerQueryKeys = {
  requests: ['provider', 'requests'] as const,
  earnings: ['provider', 'earnings'] as const,
};

export function useRequests() {
  return useQuery({ queryKey: providerQueryKeys.requests, queryFn: fetchRequests });
}

export function useRequest(requestId: string) {
  return useQuery({
    queryKey: providerQueryKeys.requests,
    queryFn: fetchRequests,
    select: requests => requests.find(request => request.id === requestId),
  });
}

export function useRespondToRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      requestId,
      answer,
    }: {
      requestId: string;
      answer: 'accepted' | 'declined';
    }) => respondToRequest(requestId, answer),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: providerQueryKeys.requests }),
  });
}

export function useSendQuote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (quote: SentQuote) => sendQuote(quote),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: providerQueryKeys.requests }),
  });
}

export function useEarnings() {
  return useQuery({ queryKey: providerQueryKeys.earnings, queryFn: fetchEarnings });
}

export function useRemindPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: remindPayment,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: providerQueryKeys.earnings }),
  });
}
