import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchWorker, searchWorkers } from '../api/workersApi';
import type { WorkerSearchFilters } from '../api/types';

export const workerQueryKeys = {
  all: ['workers'] as const,
  search: (filters: WorkerSearchFilters) =>
    [...workerQueryKeys.all, 'search', filters] as const,
  detail: (workerId: string) => [...workerQueryKeys.all, 'detail', workerId] as const,
};

export function useWorkerSearch(filters: WorkerSearchFilters) {
  return useQuery({
    queryKey: workerQueryKeys.search(filters),
    queryFn: () => searchWorkers(filters),
    // Keep the old list on screen while a new filter loads, so it doesn't flash.
    placeholderData: keepPreviousData,
  });
}

export function useWorker(workerId: string) {
  return useQuery({
    queryKey: workerQueryKeys.detail(workerId),
    queryFn: () => fetchWorker(workerId),
  });
}
