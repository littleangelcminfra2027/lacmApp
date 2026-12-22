import { useQuery } from '@tanstack/react-query';

import { fetchHomeFeed } from '../api/homeApi';

export const homeQueryKeys = {
  feed: ['home', 'feed'] as const,
};

export function useHomeFeed() {
  return useQuery({
    queryKey: homeQueryKeys.feed,
    queryFn: fetchHomeFeed,
  });
}
