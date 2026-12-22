/** Legal forms a company can register as. Names are under `companySignup.types.*`. */
export const COMPANY_TYPES = [
  'privateLimited',
  'publicLimited',
  'llp',
  'partnership',
  'proprietorship',
  'government',
] as const;
export type CompanyType = (typeof COMPANY_TYPES)[number];

/** How many officers a company can add at signup; more can be added later. */
export const MAX_OFFICERS = 20;
