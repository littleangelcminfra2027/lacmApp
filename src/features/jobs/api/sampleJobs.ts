import { toIsoDate } from '@/utils/date';

import type { Job, JobApplicant } from './types';

/** Sample applicants. Names match the sample workers so their profiles open. */
const RAMESH: JobApplicant = {
  workerId: 'w-1',
  name: 'Ramesh Kumawat',
  skill: 'mason',
  experienceYears: 12,
  distanceKm: 2.1,
  rating: 4.8,
  dailyRate: 900,
  phone: '+910000000001',
  verified: true,
  hired: false,
};

const BHANWAR: JobApplicant = {
  workerId: 'w-4',
  name: 'Bhanwar Lal Jat',
  skill: 'mason',
  experienceYears: 9,
  distanceKm: 3,
  rating: 4.6,
  dailyRate: 800,
  phone: '+910000000002',
  verified: true,
  hired: false,
};

const HEMRAJ: JobApplicant = {
  workerId: 'w-5',
  name: 'Hemraj Prajapat',
  skill: 'mason',
  experienceYears: 7,
  distanceKm: 4.7,
  rating: 4.5,
  dailyRate: 750,
  phone: '+910000000003',
  verified: true,
  hired: false,
};

function daysFromNow(days: number, hour = 9): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

/**
 * Jobs shown in demo mode, matching design screen 23. Dates are relative to
 * today so the sample never looks stale.
 */
export function createSampleJobs(): Job[] {
  return [
    {
      id: 'job-1',
      trade: 'mason',
      description:
        'Boundary wall, 120 ft long and 6 ft high, with brick and plaster. Material is on site.',
      siteLocation: 'Plot 42, Mansarovar, Jaipur',
      startDate: toIsoDate(daysFromNow(1)),
      workersNeeded: 3,
      payType: 'wholeJob',
      budget: 45000,
      urgent: true,
      status: 'open',
      postedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      applicants: [RAMESH, BHANWAR, HEMRAJ],
    },
    {
      id: 'job-2',
      trade: 'plumber',
      description: 'Bathroom fittings and kitchen sink line for a new flat.',
      siteLocation: 'Vaishali Nagar, Jaipur',
      startDate: toIsoDate(daysFromNow(4)),
      workersNeeded: 1,
      payType: 'perDay',
      budget: 850,
      urgent: false,
      status: 'open',
      postedAt: daysFromNow(-1).toISOString(),
      applicants: [],
    },
    {
      id: 'job-3',
      trade: 'electrician',
      description: 'Full house wiring for a new 2 BHK, with switch boards and lights.',
      siteLocation: 'Jagatpura, Jaipur',
      startDate: toIsoDate(daysFromNow(-3)),
      workersNeeded: 1,
      payType: 'perDay',
      budget: 800,
      urgent: false,
      status: 'inProgress',
      postedAt: daysFromNow(-6).toISOString(),
      applicants: [
        {
          workerId: 'w-3',
          name: 'Kailash Saini',
          skill: 'electrician',
          experienceYears: 10,
          distanceKm: 12.5,
          rating: 4.7,
          dailyRate: 800,
          phone: '+910000000005',
          verified: false,
          hired: true,
        },
      ],
    },
  ];
}
