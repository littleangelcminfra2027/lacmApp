/** Kinds of building work, as chips on "Add a site" (design screen 60). */
export const SITE_WORK_TYPES = [
  'house',
  'duplex',
  'shops',
  'flats',
  'repair',
  'other',
] as const;
export type SiteWorkType = (typeof SITE_WORK_TYPES)[number];

/**
 * The stages every site goes through, in order. Kept as a fixed list so each
 * one has a translated name; a site stores where it is in this list.
 */
export const SITE_STAGES = [
  'foundation',
  'structure',
  'plaster',
  'finishing',
  'handover',
] as const;
export type SiteStageKey = (typeof SITE_STAGES)[number];

/** Floors above ground: 0 is ground only ("G"), 1 is "G+1" and so on. */
export const MAX_FLOORS_ABOVE_GROUND = 20;

/** Rupee limits for a site's budget. */
export const SITE_BUDGET_LIMITS = { min: 10000, max: 1000000000 } as const;

/** Work done compared with money spent: within this many points counts as on budget. */
export const ON_BUDGET_MARGIN = 5;
