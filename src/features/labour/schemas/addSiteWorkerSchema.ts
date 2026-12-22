import { z } from 'zod';

import { isValidIndianMobile, normalizeIndianMobile, toE164 } from '@/utils/phone';

import { DAILY_RATE_LIMITS, SITE_WORKER_SKILLS } from '../constants/labour';

/** Error messages are i18n keys so the screen can show them in any language. */
export const addSiteWorkerSchema = z.object({
  name: z.string().trim().min(2, { message: 'labour.errors.name' }).max(60),
  skill: z.enum(SITE_WORKER_SKILLS),
  dailyRate: z
    .string()
    .trim()
    .regex(/^\d+$/, { message: 'labour.errors.rate' })
    .transform(Number)
    .refine(rate => rate >= DAILY_RATE_LIMITS.min && rate <= DAILY_RATE_LIMITS.max, {
      message: 'labour.errors.rate',
    }),
  /** Optional: empty means no number saved. */
  phone: z
    .string()
    .transform(normalizeIndianMobile)
    .refine(phone => phone === '' || isValidIndianMobile(phone), {
      message: 'auth.errors.invalidPhone',
    })
    .transform(phone => (phone === '' ? null : toE164(phone))),
});

export type AddSiteWorkerInput = z.input<typeof addSiteWorkerSchema>;
export type AddSiteWorkerValues = z.output<typeof addSiteWorkerSchema>;

export const EMPTY_SITE_WORKER: AddSiteWorkerInput = {
  name: '',
  skill: 'mason',
  dailyRate: '',
  phone: '',
};
