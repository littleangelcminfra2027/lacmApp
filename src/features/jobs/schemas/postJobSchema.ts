import { z } from 'zod';

import { daysFromToday, toIsoDate } from '@/utils/date';

import {
  BUDGET_LIMITS,
  JOB_TRADES,
  MAX_WORKERS_PER_JOB,
  PAY_TYPES,
  START_DATE_WINDOW_DAYS,
} from '../constants/trades';

const BUDGET_ERRORS = {
  perDay: 'jobs.errors.budgetPerDay',
  wholeJob: 'jobs.errors.budgetWholeJob',
} as const;

/** Error messages are i18n keys so the screen can show them in any language. */
export const postJobSchema = z
  .object({
    trade: z.enum(JOB_TRADES),
    description: z
      .string()
      .trim()
      .min(10, { message: 'jobs.errors.description' })
      .max(500, { message: 'jobs.errors.description' }),
    siteLocation: z.string().trim().min(3, { message: 'jobs.errors.site' }),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'jobs.errors.date' })
      .refine(
        date => {
          const days = daysFromToday(date);
          return days >= 0 && days < START_DATE_WINDOW_DAYS;
        },
        { message: 'jobs.errors.date' },
      ),
    workersNeeded: z.number().int().min(1).max(MAX_WORKERS_PER_JOB),
    payType: z.enum(PAY_TYPES),
    /** Whole rupees typed as digits; the range depends on the pay type, below. */
    budget: z
      .string()
      .trim()
      .regex(/^\d+$/, { message: 'jobs.errors.budget' })
      .transform(Number),
    urgent: z.boolean(),
  })
  .superRefine((job, context) => {
    const { min, max } = BUDGET_LIMITS[job.payType];
    if (job.budget < min || job.budget > max) {
      context.addIssue({
        code: 'custom',
        path: ['budget'],
        message: BUDGET_ERRORS[job.payType],
      });
    }
  });

export type PostJobInput = z.input<typeof postJobSchema>;
export type PostJobValues = z.output<typeof postJobSchema>;

export function emptyPostJob(today: Date = new Date()): PostJobInput {
  return {
    trade: 'mason',
    description: '',
    siteLocation: '',
    startDate: toIsoDate(today),
    workersNeeded: 1,
    payType: 'perDay',
    budget: '',
    urgent: false,
  };
}
