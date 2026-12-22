import { toIsoDate } from '@/utils/date';

import type { MaterialReceipt, MaterialUsage } from './types';

/**
 * Material on the sample site "Kumawat Villa" (site-1), matching design
 * screen 28. Supplier names are placeholders.
 */
const SITE_ID = 'site-1';

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toIsoDate(date);
}

type ReceiptSeed = Omit<MaterialReceipt, 'id' | 'siteId' | 'total'>;

const RECEIPTS: ReceiptSeed[] = [
  {
    material: 'cement',
    quantity: 60,
    unit: 'bags',
    supplier: 'Shree Balaji Building Material',
    rate: 385,
    receivedBy: 'Mukesh',
    date: daysAgo(1),
  },
  {
    material: 'steel',
    quantity: 1.2,
    unit: 'tonne',
    supplier: 'Jai Ambe Cement & Steel',
    rate: 62000,
    receivedBy: 'Mukesh',
    date: daysAgo(4),
  },
  {
    material: 'sand',
    quantity: 4,
    unit: 'brass',
    supplier: 'Ganpati Sand Supplier',
    rate: 4500,
    receivedBy: 'Ankit Sharma',
    date: daysAgo(5),
  },
  {
    material: 'bricks',
    quantity: 5000,
    unit: 'pieces',
    supplier: 'Kumawat Bhatta, Bassi',
    rate: 8,
    receivedBy: 'Mukesh',
    date: daysAgo(7),
  },
  {
    material: 'cement',
    quantity: 50,
    unit: 'bags',
    supplier: 'Shree Balaji Building Material',
    rate: 380,
    receivedBy: 'Mukesh',
    date: daysAgo(20),
  },
  {
    material: 'steel',
    quantity: 1,
    unit: 'tonne',
    supplier: 'Jai Ambe Cement & Steel',
    rate: 61500,
    receivedBy: 'Ankit Sharma',
    date: daysAgo(24),
  },
  {
    material: 'sand',
    quantity: 6,
    unit: 'brass',
    supplier: 'Ganpati Sand Supplier',
    rate: 4400,
    receivedBy: 'Mukesh',
    date: daysAgo(26),
  },
  {
    material: 'bricks',
    quantity: 6000,
    unit: 'pieces',
    supplier: 'Kumawat Bhatta, Bassi',
    rate: 8,
    receivedBy: 'Mukesh',
    date: daysAgo(30),
  },
];

export function createSampleReceipts(): MaterialReceipt[] {
  return RECEIPTS.map((seed, index) => ({
    ...seed,
    id: `mr-${index + 1}`,
    siteId: SITE_ID,
    total: Math.round(seed.quantity * seed.rate),
  }));
}

/** Use so far, leaving 46 bags, 0.8 tonne, 2 brass (low) and 3,200 bricks. */
export function createSampleUsage(): MaterialUsage[] {
  return [
    { siteId: SITE_ID, material: 'cement', quantity: 64, unit: 'bags', date: daysAgo(2) },
    {
      siteId: SITE_ID,
      material: 'steel',
      quantity: 1.4,
      unit: 'tonne',
      date: daysAgo(3),
    },
    { siteId: SITE_ID, material: 'sand', quantity: 8, unit: 'brass', date: daysAgo(3) },
    {
      siteId: SITE_ID,
      material: 'bricks',
      quantity: 7800,
      unit: 'pieces',
      date: daysAgo(2),
    },
  ];
}
