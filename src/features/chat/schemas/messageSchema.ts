import { z } from 'zod';

import { MESSAGE_MAX_LENGTH } from '../constants/chat';

/** A text message must have something in it besides spaces. */
export const messageSchema = z.object({
  body: z.string().trim().min(1).max(MESSAGE_MAX_LENGTH),
});

export type MessageInput = z.input<typeof messageSchema>;
export type MessageValues = z.output<typeof messageSchema>;

export const EMPTY_MESSAGE: MessageInput = { body: '' };
