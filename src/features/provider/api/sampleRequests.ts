import { addDays, toIsoDate } from '@/utils/date';

import type { ProviderRequest } from './types';

function minutesAgo(now: Date, minutes: number): string {
  return new Date(now.getTime() - minutes * 60 * 1000).toISOString();
}

/** The four requests on design screen 32, dated around `now`. */
export function createSampleRequests(now: Date = new Date()): ProviderRequest[] {
  const today = toIsoDate(now);
  return [
    {
      id: 'rq-1',
      kind: 'job',
      title: 'Boundary wall · 3 masons needed',
      customerId: 'cu-1',
      customerName: 'Anil Sharma',
      customerRating: 4.9,
      customerPhone: '+910000000301',
      area: 'Mansarovar, Jaipur',
      distanceKm: 4.2,
      receivedAt: minutesAgo(now, 10),
      status: 'new',
      startDate: addDays(today, 1),
      dailyRate: 900,
    },
    {
      id: 'rq-2',
      kind: 'quote',
      title: 'Bathroom tiles · 220 sq ft',
      customerId: 'cu-2',
      customerName: 'Pooja Jain',
      customerRating: null,
      customerPhone: '+910000000302',
      area: 'Vaishali Nagar',
      distanceKm: 6.8,
      receivedAt: minutesAgo(now, 60),
      status: 'new',
      dueDate: addDays(today, 6),
      quotedTotal: null,
    },
    {
      id: 'rq-3',
      kind: 'booking',
      title: 'Foundation digging',
      customerId: 'cu-3',
      customerName: 'Gopal Sharma',
      customerRating: 4.6,
      customerPhone: '+910000000303',
      area: 'Bassi',
      distanceKm: 9.5,
      receivedAt: minutesAgo(now, 3 * 60),
      status: 'new',
      machineTitle: 'JCB 3DX Super',
      startDate: addDays(today, 2),
      startHour: 8,
      quantity: 4,
      unit: 'hour',
      estimate: 4900,
    },
    {
      id: 'rq-4',
      kind: 'hire',
      title: 'Plaster repair · 2 rooms',
      customerId: 'cu-4',
      customerName: 'Vikram Singh Shekhawat',
      customerRating: null,
      customerPhone: '+910000000304',
      area: 'Jhotwara',
      distanceKm: 1.2,
      receivedAt: minutesAgo(now, 26 * 60),
      status: 'new',
      startDate: addDays(today, 1),
      startHour: 9,
      days: 1,
    },
  ];
}
