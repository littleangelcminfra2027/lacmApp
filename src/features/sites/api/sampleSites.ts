import { toIsoDate } from '@/utils/date';

import type { Site } from './types';

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toIsoDate(date);
}

function daysAhead(days: number): string {
  return daysAgo(-days);
}

/**
 * Sites shown in demo mode, matching design screens 24 and 25. Names are
 * placeholders and dates are relative to today so the sample never looks stale.
 */
export function createSampleSites(): Site[] {
  return [
    {
      id: 'site-1',
      name: 'Kumawat Villa',
      address: 'Jagatpura, Jaipur',
      workType: 'house',
      floorsAboveGround: 1,
      startDate: daysAgo(110),
      handoverDate: daysAhead(100),
      ownerName: 'Mohan Kumawat',
      engineerName: 'Ankit Sharma',
      budget: 4200000,
      spent: 2460000,
      spentThisMonth: 380000,
      workersToday: 5,
      progressPercent: 62,
      stages: [
        { key: 'foundation', status: 'done', doneOn: daysAgo(78) },
        { key: 'structure', status: 'current', doneOn: null },
        { key: 'plaster', status: 'upcoming', doneOn: null },
        { key: 'finishing', status: 'upcoming', doneOn: null },
        { key: 'handover', status: 'upcoming', doneOn: null },
      ],
    },
    {
      id: 'site-2',
      name: 'Sharma Duplex',
      address: 'Mansarovar, Jaipur',
      workType: 'duplex',
      floorsAboveGround: 1,
      startDate: daysAgo(45),
      handoverDate: daysAhead(240),
      ownerName: 'Rakesh Sharma',
      engineerName: null,
      budget: 6500000,
      spent: 1750000,
      spentThisMonth: 210000,
      workersToday: 6,
      progressPercent: 28,
      stages: [
        { key: 'foundation', status: 'current', doneOn: null },
        { key: 'structure', status: 'upcoming', doneOn: null },
        { key: 'plaster', status: 'upcoming', doneOn: null },
        { key: 'finishing', status: 'upcoming', doneOn: null },
        { key: 'handover', status: 'upcoming', doneOn: null },
      ],
    },
    {
      id: 'site-3',
      name: 'Shop complex',
      address: 'Sikar Road, Jaipur',
      workType: 'shops',
      floorsAboveGround: 0,
      startDate: daysAgo(200),
      handoverDate: daysAhead(30),
      ownerName: null,
      engineerName: 'Vikas Jain',
      budget: 3000000,
      spent: 2800000,
      spentThisMonth: 120000,
      workersToday: 3,
      progressPercent: 85,
      stages: [
        { key: 'foundation', status: 'done', doneOn: daysAgo(170) },
        { key: 'structure', status: 'done', doneOn: daysAgo(90) },
        { key: 'plaster', status: 'current', doneOn: null },
        { key: 'finishing', status: 'upcoming', doneOn: null },
        { key: 'handover', status: 'upcoming', doneOn: null },
      ],
    },
  ];
}
