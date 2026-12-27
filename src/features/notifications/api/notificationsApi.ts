import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import { createSampleNotifications } from './sampleNotifications';
import type { AppNotification } from './types';

/**
 * The signed-in user's notifications (design screen 82). Live mode reads the
 * `notifications` table, which the server fills; demo mode starts from samples.
 */

const TABLE = 'notifications';
const DEMO_DELAY_MS = 200;
const PAGE_SIZE = 50;

let demoNotifications: AppNotification[] = createSampleNotifications();

/** Puts the demo notifications back to the samples. Used by tests and between users. */
export function resetDemoNotifications(): void {
  demoNotifications = createSampleNotifications();
}

interface NotificationRow {
  id: string;
  kind: AppNotification['kind'];
  params: AppNotification['params'];
  created_at: string;
  read_at: string | null;
}

function fromRow(row: NotificationRow): AppNotification {
  // The kind and params columns are written together by the server.
  return {
    id: row.id,
    kind: row.kind,
    params: row.params,
    createdAt: row.created_at,
    readAt: row.read_at,
  } as AppNotification;
}

/** Newest first. */
export async function fetchNotifications(userId: string): Promise<AppNotification[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return [...demoNotifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const { data, error } = await supabase
    .from(TABLE)
    .select('id, kind, params, created_at, read_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(PAGE_SIZE)
    .returns<NotificationRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(fromRow);
}

/** Marks the given notifications, or every unread one when `ids` is omitted, as read. */
export async function markRead(userId: string, ids?: readonly string[]): Promise<void> {
  const now = new Date().toISOString();
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoNotifications = demoNotifications.map(item =>
      item.readAt === null && (!ids || ids.includes(item.id))
        ? { ...item, readAt: now }
        : item,
    );
    return;
  }
  let query = supabase
    .from(TABLE)
    .update({ read_at: now })
    .eq('user_id', userId)
    .is('read_at', null);
  if (ids) {
    query = query.in('id', [...ids]);
  }
  const { error } = await query;
  if (error) {
    throw new Error(error.message);
  }
}
