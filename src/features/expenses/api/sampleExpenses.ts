import { toIsoDate } from '@/utils/date';

import type { Expense } from './types';

/**
 * Expenses written down on the sample site "Kumawat Villa" (site-1),
 * matching design screen 30. Material deliveries come from the material log.
 */
const SITE_ID = 'site-1';

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toIsoDate(date);
}

export function createSampleExpenses(): Expense[] {
  const seeds: Omit<Expense, 'id' | 'siteId'>[] = [
    {
      type: 'labour',
      amount: 19525,
      paidTo: 'Weekly wages, 6 workers',
      date: daysAgo(3),
      method: 'upi',
    },
    {
      type: 'machine',
      amount: 9300,
      paidTo: 'JCB, 8 hours',
      date: daysAgo(6),
      method: 'upi',
    },
    {
      type: 'other',
      amount: 6500,
      paidTo: 'Shuttering plates rent',
      date: daysAgo(7),
      method: 'cash',
    },
    {
      type: 'labour',
      amount: 18900,
      paidTo: 'Weekly wages, 6 workers',
      date: daysAgo(10),
      method: 'upi',
    },
    {
      type: 'machine',
      amount: 4800,
      paidTo: 'Water tanker, 6 trips',
      date: daysAgo(11),
      method: 'cash',
    },
    {
      type: 'transport',
      amount: 1800,
      paidTo: 'Shyam tractor, sand trip',
      date: daysAgo(12),
      method: 'cash',
    },
    {
      type: 'food',
      amount: 2200,
      paidTo: 'Tea and snacks for the crew',
      date: daysAgo(13),
      method: 'cash',
    },
    {
      type: 'machine',
      amount: 12500,
      paidTo: 'Transit mixer, ground slab',
      date: daysAgo(15),
      method: 'bank',
    },
    {
      type: 'labour',
      amount: 17600,
      paidTo: 'Weekly wages, 5 workers',
      date: daysAgo(17),
      method: 'upi',
    },
  ];
  return seeds.map((seed, index) => ({
    ...seed,
    id: `exp-${index + 1}`,
    siteId: SITE_ID,
  }));
}
