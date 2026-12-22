import type { MaterialUnit, SiteMaterial } from '../constants/materials';

/** A delivery of material to a site. */
export interface MaterialReceipt {
  id: string;
  siteId: string;
  material: SiteMaterial;
  quantity: number;
  unit: MaterialUnit;
  supplier: string;
  /** Rupees per unit. */
  rate: number;
  /** Quantity times rate, rounded to whole rupees. */
  total: number;
  receivedBy: string;
  /** ISO date. */
  date: string;
}

/** Material used up on a site, e.g. from a daily report. */
export interface MaterialUsage {
  siteId: string;
  material: SiteMaterial;
  quantity: number;
  unit: MaterialUnit;
  /** ISO date. */
  date: string;
}

export interface MaterialStock {
  material: SiteMaterial;
  unit: MaterialUnit;
  left: number;
  low: boolean;
}
