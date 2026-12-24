import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';

import { fetchNotifications, markRead } from '../api/notificationsApi';

export const notificationQueryKeys = {
  mine: (userId: string) => ['notifications', userId] as const,
};

/** How often the bell checks for new notifications while the app is open. */
const REFRESH_MS = 60_000;

function useNotificationsQueryOptions() {
  const userId = useSessionStore(state => state.user?.id ?? '');
  return {
    queryKey: notificationQueryKeys.mine(userId),
    queryFn: () => fetchNotifications(userId),
    enabled: userId !== '',
    refetchInterval: REFRESH_MS,
  };
}

export function useNotifications() {
  return useQuery(useNotificationsQueryOptions());
}

export function useUnreadCount() {
  return useQuery({
    ...useNotificationsQueryOptions(),
    select: notifications => notifications.filter(item => item.readAt === null).length,
  });
}

export function useMarkRead() {
  const userId = useSessionStore(state => state.user?.id);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids?: readonly string[]) => {
      if (!userId) {
        throw new Error('Sign in to read notifications');
      }
      return markRead(userId, ids);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}
