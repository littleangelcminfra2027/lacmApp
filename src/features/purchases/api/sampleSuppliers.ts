import type { MaterialUnit } from '@/features/materials';

import type { PurchaseCategory } from '../constants/purchases';
import type { Supplier } from './types';

/** Shops around Mansarovar, Jaipur; the three nearest match design screen 21. */
export const SAMPLE_SUPPLIERS: readonly Supplier[] = [
  {
    id: 'sp-1',
    name: 'Shree Balaji Building Material',
    phone: '+910000000501',
    rating: 4.7,
    distanceKm: 1.8,
    verified: true,
    categories: ['cement', 'steel', 'sand', 'aggregate', 'bricks'],
  },
  {
    id: 'sp-2',
    name: 'Jai Ambe Cement & Steel',
    phone: '+910000000502',
    rating: 4.6,
    distanceKm: 3.6,
    verified: true,
    categories: ['cement', 'steel', 'tiles', 'paint'],
  },
  {
    id: 'sp-3',
    name: 'Mahaveer Traders',
    phone: '+910000000503',
    rating: 4.5,
    distanceKm: 2.9,
    verified: true,
    categories: ['cement', 'sand', 'aggregate', 'bricks', 'plumbing', 'electrical'],
  },
  {
    id: 'sp-4',
    name: 'Gupta Hardware & Sanitary',
    phone: '+910000000504',
    rating: 4.4,
    distanceKm: 6.2,
    verified: false,
    categories: ['cement', 'plumbing', 'electrical', 'paint', 'tiles'],
  },
  {
    id: 'sp-5',
    name: 'Rajasthan Tiles Gallery',
    phone: '+910000000505',
    rating: 4.8,
    distanceKm: 8.4,
    verified: true,
    categories: ['cement', 'tiles', 'paint', 'steel'],
  },
  {
    id: 'sp-6',
    name: 'Krishna Sand Supply',
    phone: '+910000000506',
    rating: 4.3,
    distanceKm: 12.5,
    verified: false,
    categories: ['sand', 'aggregate'],
  },
];

/** A typical Jaipur price for each way a material is sold, in rupees. */
export const SAMPLE_PRICES: Record<
  PurchaseCategory,
  Partial<Record<MaterialUnit, number>>
> = {
  cement: { bags: 385, tonne: 7700 },
  steel: { tonne: 58000, kg: 58 },
  sand: { brass: 3200, tonne: 1100 },
  aggregate: { brass: 2800, tonne: 950 },
  bricks: { pieces: 8 },
  tiles: { boxes: 450, pieces: 45 },
  paint: { pieces: 2200 },
  plumbing: { pieces: 350 },
  electrical: { pieces: 120 },
};

/** Brands the sample shops quote, by category; one per shop in turn. */
export const SAMPLE_BRANDS: Partial<Record<PurchaseCategory, readonly string[]>> = {
  cement: ['UltraTech OPC 53', 'Ambuja OPC 53', 'Shree OPC 53'],
  steel: ['Kamdhenu TMT Fe 550', 'Jindal Panther TMT', 'SAIL TMT Fe 500'],
  tiles: ['Kajaria', 'Somany', 'Johnson'],
  paint: ['Asian Paints', 'Berger', 'Nerolac'],
};

/** How each of the first three shops prices and delivers, in turn. */
export const SAMPLE_OFFERS = [
  { priceFactor: 1, daysBeforeDeadline: 1, unloadingCharge: 0 },
  { priceFactor: 1.018, daysBeforeDeadline: 2, unloadingCharge: 300 },
  { priceFactor: 1.034, daysBeforeDeadline: 0, unloadingCharge: 0 },
] as const;
