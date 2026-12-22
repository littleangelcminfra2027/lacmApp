/** Materials tracked on a site, as chips on "Material received" (design screen 62). */
export const SITE_MATERIALS = [
  'cement',
  'steel',
  'sand',
  'aggregate',
  'bricks',
  'tiles',
] as const;
export type SiteMaterial = (typeof SITE_MATERIALS)[number];

export const MATERIAL_UNITS = [
  'bags',
  'tonne',
  'brass',
  'pieces',
  'boxes',
  'kg',
] as const;
export type MaterialUnit = (typeof MATERIAL_UNITS)[number];

/** The unit each material is usually bought in; picked first on the form. */
export const DEFAULT_UNITS: Record<SiteMaterial, MaterialUnit> = {
  cement: 'bags',
  steel: 'tonne',
  sand: 'brass',
  aggregate: 'brass',
  bricks: 'pieces',
  tiles: 'boxes',
};

/**
 * Below this much stock (in the default unit) a material shows
 * "Low stock, reorder". Rough site rules of thumb until users can set their own.
 */
export const LOW_STOCK_AT: Record<SiteMaterial, number> = {
  cement: 50,
  steel: 0.5,
  sand: 3,
  aggregate: 3,
  bricks: 1000,
  tiles: 10,
};

export const QUANTITY_LIMITS = { min: 0.01, max: 1000000 } as const;
export const RATE_LIMITS = { min: 1, max: 1000000 } as const;
