import { MESSAGE_MAX_LENGTH } from '../constants/chat';
import { messageSchema } from '../schemas/messageSchema';

describe('messageSchema', () => {
  it('trims the message', () => {
    expect(messageSchema.parse({ body: '  Coming at 9  ' })).toEqual({
      body: 'Coming at 9',
    });
  });

  it('rejects an empty or spaces-only message', () => {
    expect(messageSchema.safeParse({ body: '   ' }).success).toBe(false);
  });

  it('rejects a message that is too long', () => {
    expect(
      messageSchema.safeParse({ body: 'a'.repeat(MESSAGE_MAX_LENGTH + 1) }).success,
    ).toBe(false);
  });
});
