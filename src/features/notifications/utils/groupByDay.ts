import { toIsoDate } from '@/utils/date';

import type { AppNotification } from '../api/types';

export interface NotificationGroups {
  today: AppNotification[];
  earlier: AppNotification[];
}

/** Splits notifications (already newest first) into today's and earlier ones. */
export function groupByDay(
  notifications: readonly AppNotification[],
  now: Date = new Date(),
): NotificationGroups {
  const today = toIsoDate(now);
  return {
    today: notifications.filter(item => toIsoDate(new Date(item.createdAt)) === today),
    earlier: notifications.filter(item => toIsoDate(new Date(item.createdAt)) !== today),
  };
}
