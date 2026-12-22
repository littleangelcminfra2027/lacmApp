import type { ChatJobRef, ChatPeerRef } from '@/navigation/types';

/** Who a chat is with and what it is about. Defined with the route params. */
export type ChatPeer = ChatPeerRef;
export type ChatJobTopic = ChatJobRef;

interface ChatMessageBase {
  id: string;
  fromMe: boolean;
  /** ISO timestamp. */
  sentAt: string;
  /** When the recipient read it; null while unread. */
  readAt: string | null;
}

export type ChatMessage = ChatMessageBase &
  (
    | { kind: 'text'; body: string }
    | { kind: 'location'; label: string }
    /** Photos without a url are shown as a placeholder until photo upload exists. */
    | { kind: 'photo'; caption: string; url?: string }
  );

export type ChatMessageKind = ChatMessage['kind'];
