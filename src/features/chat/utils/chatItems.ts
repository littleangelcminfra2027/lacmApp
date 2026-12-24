import { toIsoDate } from '@/utils/date';

import type { ChatMessage } from '../api/types';

export type ChatListItem =
  | { type: 'message'; key: string; message: ChatMessage }
  /** A "Today" or date chip before the first message of each day. */
  | { type: 'day'; key: string; date: string };

/**
 * Turns a conversation (oldest first) into list rows with a day chip before
 * each new day, newest row first, for an inverted list.
 */
export function buildChatItems(messages: readonly ChatMessage[]): ChatListItem[] {
  const items: ChatListItem[] = [];
  let currentDay: string | undefined;
  for (const message of messages) {
    const day = toIsoDate(new Date(message.sentAt));
    if (day !== currentDay) {
      items.push({ type: 'day', key: `day-${day}`, date: day });
      currentDay = day;
    }
    items.push({ type: 'message', key: message.id, message });
  }
  return items.reverse();
}
