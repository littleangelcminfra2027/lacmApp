export const ATTENDANCE_MARKS = ['present', 'half', 'absent'] as const;
export type AttendanceMark = (typeof ATTENDANCE_MARKS)[number];

/** Days of work each mark counts for when wages are added up. */
export const DAYS_WORKED: Record<AttendanceMark, number> = {
  present: 1,
  half: 0.5,
  absent: 0,
};

export const PAYMENT_METHODS = ['cash', 'upi', 'bank'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** Trades a site worker can be added with; keys of `skills.*` in the translations. */
export const SITE_WORKER_SKILLS = [
  'mason',
  'helper',
  'carpenter',
  'shutteringCarpenter',
  'barBender',
  'plumber',
  'electrician',
  'painter',
  'tileMason',
  'welder',
] as const;
export type SiteWorkerSkill = (typeof SITE_WORKER_SKILLS)[number];

/** Rupee limits for a daily rate and for one advance. */
export const DAILY_RATE_LIMITS = { min: 100, max: 20000 } as const;
export const ADVANCE_LIMITS = { min: 50, max: 100000 } as const;

/** Wages are paid weekly, on Saturday. Values match Date#getDay(). */
export const WEEK_STARTS_ON = 1;
export const PAYDAY = 6;
