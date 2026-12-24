import type { ChatMessage } from '../api/types';
import { buildChatItems } from '../utils/chatItems';

function text(id: string, sentAt: string): ChatMessage {
  return { id, kind: 'text', body: id, fromMe: true, sentAt, readAt: null };
}

describe('buildChatItems', () => {
  it('puts a day chip before each day and lists newest first', () => {
    const items = buildChatItems([
      text('a', new Date(2026, 11, 20, 9).toISOString()),
      text('b', new Date(2026, 11, 20, 18).toISOString()),
      text('c', new Date(2026, 11, 22, 10).toISOString()),
    ]);

    expect(items.map(item => item.key)).toEqual([
      'c',
      'day-2026-12-22',
      'b',
      'a',
      'day-2026-12-20',
    ]);
  });

  it('returns nothing for an empty chat', () => {
    expect(buildChatItems([])).toEqual([]);
  });
});
