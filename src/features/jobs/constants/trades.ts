import {
  BriefcaseBusiness,
  Hammer,
  PaintRoller,
  Truck,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';

/** Kinds of work a customer can post, in the order of the design's grid. */
export const JOB_TRADES = [
  'mason',
  'plumber',
  'electrician',
  'painter',
  'machine',
  'contractor',
] as const;

export type JobTrade = (typeof JOB_TRADES)[number];

export const TRADE_ICONS: Record<JobTrade, LucideIcon> = {
  mason: Hammer,
  plumber: Wrench,
  electrician: Zap,
  painter: PaintRoller,
  machine: Truck,
  contractor: BriefcaseBusiness,
};

/**
 * Usual daily pay near the user, shown as a hint under the budget.
 * Fixed sample ranges until rates come from real job data.
 */
export const TYPICAL_DAILY_RATES: Record<JobTrade, { min: number; max: number }> = {
  mason: { min: 800, max: 950 },
  plumber: { min: 700, max: 900 },
  electrician: { min: 750, max: 950 },
  painter: { min: 650, max: 850 },
  machine: { min: 7000, max: 9000 },
  contractor: { min: 1200, max: 1800 },
};

export const PAY_TYPES = ['perDay', 'wholeJob'] as const;
export type PayType = (typeof PAY_TYPES)[number];

/** Rupee limits for the budget field. */
export const BUDGET_LIMITS: Record<PayType, { min: number; max: number }> = {
  perDay: { min: 100, max: 20000 },
  wholeJob: { min: 500, max: 10000000 },
};

/** Most workers one job can ask for. */
export const MAX_WORKERS_PER_JOB = 50;

/** How many days ahead a start date can be picked. */
export const START_DATE_WINDOW_DAYS = 21;
