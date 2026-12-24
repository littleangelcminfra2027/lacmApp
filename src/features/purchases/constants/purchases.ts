import {
  Box,
  BrickWall,
  Grid3x3,
  Hammer,
  Layers,
  Mountain,
  PaintRoller,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';

import type { MaterialUnit } from '@/features/materials';

/** Categories on "Browse by category" (design screen 20), in design order. */
export const PURCHASE_CATEGORIES = [
  'cement',
  'steel',
  'sand',
  'aggregate',
  'bricks',
  'tiles',
  'paint',
  'plumbing',
  'electrical',
] as const;
export type PurchaseCategory = (typeof PURCHASE_CATEGORIES)[number];

export const CATEGORY_ICONS: Record<PurchaseCategory, LucideIcon> = {
  cement: Box,
  steel: Hammer,
  sand: Mountain,
  aggregate: Layers,
  bricks: BrickWall,
  tiles: Grid3x3,
  paint: PaintRoller,
  plumbing: Wrench,
  electrical: Zap,
};

/**
 * The units each material is sold in; the first is picked by default. Only
 * sensible pairs are offered, so nobody asks for a brass of cement.
 */
export const CATEGORY_UNITS: Record<PurchaseCategory, readonly MaterialUnit[]> = {
  cement: ['bags', 'tonne'],
  steel: ['tonne', 'kg'],
  sand: ['brass', 'tonne'],
  aggregate: ['brass', 'tonne'],
  bricks: ['pieces'],
  tiles: ['boxes', 'pieces'],
  paint: ['pieces'],
  plumbing: ['pieces'],
  electrical: ['pieces'],
};

/** Suppliers further than this aren't asked for a quote. */
export const SUPPLIER_RADIUS_KM = 10;

/** How far ahead a delivery can be asked for. */
export const DELIVERY_WINDOW_DAYS = 30;

export const QUANTITY_MAX = 100_000;
