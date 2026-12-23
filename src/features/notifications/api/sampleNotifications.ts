import { addDays, toIsoDate } from '@/utils/date';

import type { AppNotification } from './types';

function hoursAgo(now: Date, hours: number): string {
  return new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();
}

/** The notifications on design screen 82, dated around `now`. */
export function createSampleNotifications(now: Date = new Date()): AppNotification[] {
  const today = toIsoDate(now);
  return [
    {
      id: 'nt-1',
      kind: 'quotesReceived',
      createdAt: hoursAgo(now, 0.2),
      readAt: null,
      params: {
        count: 3,
        material: 'cement',
        amount: 46200,
        shop: 'Shree Balaji Building Material',
      },
    },
    {
      id: 'nt-2',
      kind: 'bookingConfirmed',
      createdAt: hoursAgo(now, 1),
      readAt: null,
      params: {
        machine: 'JCB',
        owner: 'Prakash Gurjar',
        place: 'Mansarovar',
        date: addDays(today, 2),
        hour: 8,
      },
    },
    {
      id: 'nt-3',
      kind: 'newApplicants',
      createdAt: hoursAgo(now, 2),
      readAt: null,
      params: {
        count: 2,
        names: 'Ramesh Kumawat, Bhanwar Lal Jat',
        job: 'Boundary wall',
      },
    },
    {
      id: 'nt-4',
      kind: 'wagesDue',
      createdAt: hoursAgo(now, 4),
      readAt: hoursAgo(now, 3),
      params: { amount: 19525, workers: 6, siteId: 'site-1', siteName: 'Kumawat Villa' },
    },
    {
      id: 'nt-5',
      kind: 'verified',
      createdAt: hoursAgo(now, 26),
      readAt: hoursAgo(now, 25),
      params: {},
    },
    {
      id: 'nt-6',
      kind: 'rateWorker',
      createdAt: hoursAgo(now, 24 * 8),
      readAt: null,
      params: {
        name: 'Hemraj Prajapat',
        work: 'Plaster work',
        area: 'Mansarovar',
        finishedOn: addDays(today, -8),
      },
    },
  ];
}
