import { QueryClient } from '@tanstack/react-query';

import { connectOnlineManager } from '@/services/network';

connectOnlineManager();

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 60 * 1000,
    },
    mutations: {
      retry: false,
    },
  },
});
