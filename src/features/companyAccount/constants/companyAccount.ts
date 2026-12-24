import type { NeedKind, RateUnit } from '@/features/network';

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

/** What a company can ask for in one requirement (design 47), in the order shown. */
export const REQUIREMENT_LINES = [
  'labour',
  'operators',
  'dumpers',
  'hydra',
  'campers',
  'contractors',
] as const;
export type RequirementLine = (typeof REQUIREMENT_LINES)[number];

/** How each line is listed on the project once posted, and what it is counted in. */
export const REQUIREMENT_LINE_NEEDS: Record<
  RequirementLine,
  {
    kind: NeedKind;
    rateUnit: RateUnit;
    unit: 'workers' | 'vehicles' | 'machines' | 'subcontract';
  }
> = {
  labour: { kind: 'labour', rateUnit: 'day', unit: 'workers' },
  operators: { kind: 'labour', rateUnit: 'day', unit: 'workers' },
  dumpers: { kind: 'vehicle', rateUnit: 'month', unit: 'vehicles' },
  hydra: { kind: 'machine', rateUnit: 'day', unit: 'machines' },
  campers: { kind: 'vehicle', rateUnit: 'month', unit: 'vehicles' },
  contractors: { kind: 'subcontract', rateUnit: 'job', unit: 'subcontract' },
};

/** Lines paid by the day rate the company enters. */
export const DAY_RATE_LINES: readonly RequirementLine[] = ['labour', 'operators'];

export const MAX_LINE_QUANTITY = 999;
export const MAX_DURATION_MONTHS = 36;

/** Days to pay a vendor's bill, as offered on the form. */
export const PAYMENT_TERMS_DAYS = [7, 15, 30, 45, 60] as const;
export type PaymentTermsDays = (typeof PAYMENT_TERMS_DAYS)[number];

/** How far a live alert reaches from the site, in km. */
export const ALERT_RADIUS_KM = 150;
