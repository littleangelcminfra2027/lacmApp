import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import { createSampleChats } from './sampleChats';
import type { ChatMessage } from './types';

/**
 * One-to-one messages between the signed-in user and another user (design
 * screen 81). Live mode uses the `chat_messages` table; demo mode keeps
 * conversations in memory, starting from one sample chat.
 */

const TABLE = 'chat_messages';
const DEMO_DELAY_MS = 150;
const PAGE_SIZE = 200;

/** Live user ids are UUIDs; anything else (such as a sample id) can't be chatted with. */
const USER_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function assertUserId(id: string): void {
  if (!USER_ID_PATTERN.test(id)) {
    throw new Error('This person has no account to chat with yet');
  }
}

let demoChats: Record<string, ChatMessage[]> = createSampleChats();

/** Puts the demo chats back to the sample. Used by tests and between users. */
export function resetDemoChats(): void {
  demoChats = createSampleChats();
}

interface ChatMessageRow {
  id: string;
  sender_id: string;
  kind: ChatMessage['kind'];
  params: Record<string, unknown>;
  created_at: string;
  read_at: string | null;
}

function fromRow(row: ChatMessageRow, userId: string): ChatMessage {
  // kind and params are written together, so params always match the kind.
  return {
    ...row.params,
    id: row.id,
    kind: row.kind,
    fromMe: row.sender_id === userId,
    sentAt: row.created_at,
    readAt: row.read_at,
  } as ChatMessage;
}

/** The conversation with `peerId`, oldest first. */
export async function fetchMessages(
  userId: string,
  peerId: string,
): Promise<ChatMessage[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return [...(demoChats[peerId] ?? [])];
  }
  // The ids go into a filter string, so check them first.
  assertUserId(userId);
  assertUserId(peerId);
  const { data, error } = await supabase
    .from(TABLE)
    .select('id, sender_id, kind, params, created_at, read_at')
    .or(
      `and(sender_id.eq.${userId},recipient_id.eq.${peerId}),` +
        `and(sender_id.eq.${peerId},recipient_id.eq.${userId})`,
    )
    .order('created_at', { ascending: false })
    .limit(PAGE_SIZE)
    .returns<ChatMessageRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(row => fromRow(row, userId)).reverse();
}

/** Sends a text message to `peerId`. */
export async function sendTextMessage(
  userId: string,
  peerId: string,
  body: string,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    const message: ChatMessage = {
      id: `cm-${Date.now()}`,
      kind: 'text',
      body,
      fromMe: true,
      sentAt: new Date().toISOString(),
      readAt: null,
    };
    demoChats = { ...demoChats, [peerId]: [...(demoChats[peerId] ?? []), message] };
    return;
  }
  assertUserId(peerId);
  const { error } = await supabase.from(TABLE).insert({
    sender_id: userId,
    recipient_id: peerId,
    kind: 'text',
    params: { body },
  });
  if (error) {
    throw new Error(error.message);
  }
}

/** Marks every unread message from `peerId` as read. */
export async function markChatRead(userId: string, peerId: string): Promise<void> {
  const now = new Date().toISOString();
  if (!supabase) {
    demoChats = {
      ...demoChats,
      [peerId]: (demoChats[peerId] ?? []).map(message =>
        !message.fromMe && message.readAt === null
          ? { ...message, readAt: now }
          : message,
      ),
    };
    return;
  }
  const { error } = await supabase
    .from(TABLE)
    .update({ read_at: now })
    .eq('sender_id', peerId)
    .eq('recipient_id', userId)
    .is('read_at', null);
  if (error) {
    throw new Error(error.message);
  }
}
