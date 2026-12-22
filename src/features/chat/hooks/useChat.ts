import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';

import { fetchMessages, markChatRead, sendTextMessage } from '../api/chatApi';
import { CHAT_REFRESH_MS } from '../constants/chat';

export const chatQueryKeys = {
  conversation: (userId: string, peerId: string) => ['chat', userId, peerId] as const,
};

function useUserId(): string {
  return useSessionStore(state => state.user?.id ?? '');
}

/** The conversation with `peerId`, refreshed while the chat is open. */
export function useChatMessages(peerId: string) {
  const userId = useUserId();
  return useQuery({
    queryKey: chatQueryKeys.conversation(userId, peerId),
    queryFn: () => fetchMessages(userId, peerId),
    enabled: userId !== '',
    refetchInterval: CHAT_REFRESH_MS,
  });
}

export function useSendMessage(peerId: string) {
  const userId = useUserId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => sendTextMessage(userId, peerId, body),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: chatQueryKeys.conversation(userId, peerId),
      }),
  });
}

export function useMarkChatRead(peerId: string) {
  const userId = useUserId();
  return useMutation({
    mutationFn: () => markChatRead(userId, peerId),
  });
}
