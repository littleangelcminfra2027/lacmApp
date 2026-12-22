import { addDays, toIsoDate } from '@/utils/date';

import type { Earning } from './types';

interface SampleWork {
  title: string;
  area: string;
  customerName: string;
  amount: number;
  /** Days before today the work was finished. */
  daysAgo: number;
  /** Days after the work the customer paid, or null if still unpaid. */
  paidAfter: number | null;
}

const SAMPLE_WORK: SampleWork[] = [
  {
    title: 'Floor tiles',
    area: 'Vaishali Nagar',
    customerName: 'Pooja Jain',
    amount: 5400,
    daysAgo: 8,
    paidAfter: 0,
  },
  {
    title: 'Boundary wall',
    area: 'Bassi',
    customerName: 'Gopal Sharma',
    amount: 7200,
    daysAgo: 13,
    paidAfter: 1,
  },
  {
    title: 'Kitchen platform',
    area: 'Jhotwara',
    customerName: 'Sunita Kanwar',
    amount: 2600,
    daysAgo: 17,
    paidAfter: 0,
  },
  {
    title: 'Plaster',
    area: 'Mansarovar',
    customerName: 'Anil Sharma',
    amount: 2000,
    daysAgo: 6,
    paidAfter: null,
  },
  {
    title: 'Repair',
    area: 'Jhotwara',
    customerName: 'Vikram Singh Shekhawat',
    amount: 1200,
    daysAgo: 2,
    paidAfter: null,
  },
  {
    title: 'Gate painting',
    area: 'Sanganer',
    customerName: 'Mahesh Saini',
    amount: 1500,
    daysAgo: 3,
    paidAfter: 1,
  },
  {
    title: 'Bathroom fittings',
    area: 'Pratap Nagar',
    customerName: 'Ritu Agarwal',
    amount: 1800,
    daysAgo: 10,
    paidAfter: 0,
  },
  {
    title: 'Terrace waterproofing',
    area: 'Vidhyadhar Nagar',
    customerName: 'Deepak Jangid',
    amount: 3400,
    daysAgo: 19,
    paidAfter: 2,
  },
  {
    title: 'Wall putty',
    area: 'Malviya Nagar',
    customerName: 'Rekha Meena',
    amount: 900,
    daysAgo: 1,
    paidAfter: 0,
  },
  {
    title: 'Roof slab',
    area: 'Bagru',
    customerName: 'Hari Om Yadav',
    amount: 9600,
    daysAgo: 34,
    paidAfter: 2,
  },
  {
    title: 'Compound gate',
    area: 'Chomu',
    customerName: 'Naresh Choudhary',
    amount: 4200,
    daysAgo: 41,
    paidAfter: 3,
  },
];

/** Days a customer has to pay after the work is done. */
const PAYMENT_TERM_DAYS = 2;

/** Finished work for the earnings screen (design screen 34), dated around `now`. */
export function createSampleEarnings(now: Date = new Date()): Earning[] {
  const today = toIsoDate(now);
  return SAMPLE_WORK.map((work, index) => {
    const workDate = addDays(today, -work.daysAgo);
    return {
      id: `er-${index + 1}`,
      title: work.title,
      area: work.area,
      customerName: work.customerName,
      customerPhone: `+9100000004${String(index + 1).padStart(2, '0')}`,
      amount: work.amount,
      workDate,
      dueDate: addDays(workDate, PAYMENT_TERM_DAYS),
      paidOn: work.paidAfter === null ? null : addDays(workDate, work.paidAfter),
      remindedOn: null,
    };
  });
}
