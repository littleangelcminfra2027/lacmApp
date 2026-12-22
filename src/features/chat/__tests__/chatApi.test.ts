import {
  fetchMessages,
  markChatRead,
  resetDemoChats,
  sendTextMessage,
} from '../api/chatApi';

const ME = 'user-1';

describe('chatApi (demo)', () => {
  beforeEach(() => resetDemoChats());

  it('starts with the sample chat and an empty one for anyone else', async () => {
    expect(await fetchMessages(ME, 'w-1')).toHaveLength(4);
    expect(await fetchMessages(ME, 'w-9')).toEqual([]);
  });

  it('adds a sent message to the end, unread', async () => {
    await sendTextMessage(ME, 'w-9', 'Hello');

    const [message] = await fetchMessages(ME, 'w-9');
    expect(message).toMatchObject({
      kind: 'text',
      body: 'Hello',
      fromMe: true,
      readAt: null,
    });
  });

  it('marks the other person’s messages read and leaves mine alone', async () => {
    await sendTextMessage(ME, 'w-1', 'One more thing');
    await markChatRead(ME, 'w-1');

    const messages = await fetchMessages(ME, 'w-1');
    expect(messages.filter(m => !m.fromMe).every(m => m.readAt !== null)).toBe(true);
    expect(messages.at(-1)?.readAt).toBeNull();
  });
});
