import { z } from 'zod';

import {
  MAX_FLOORS_ABOVE_GROUND,
  SITE_BUDGET_LIMITS,
  SITE_WORK_TYPES,
} from '../constants/sites';

/** Error messages are i18n keys so the screen can show them in any language. */
export const addSiteSchema = z.object({
  name: z.string().trim().min(2, { message: 'sites.errors.name' }).max(60),
  address: z.string().trim().min(5, { message: 'sites.errors.address' }),
  workType: z.enum(SITE_WORK_TYPES),
  floorsAboveGround: z.number().int().min(0).max(MAX_FLOORS_ABOVE_GROUND),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'sites.errors.startDate' }),
  budget: z
    .string()
    .trim()
    .regex(/^\d+$/, { message: 'sites.errors.budget' })
    .transform(Number)
    .refine(
      budget => budget >= SITE_BUDGET_LIMITS.min && budget <= SITE_BUDGET_LIMITS.max,
      { message: 'sites.errors.budget' },
    ),
});

export type AddSiteInput = z.input<typeof addSiteSchema>;
export type AddSiteValues = z.output<typeof addSiteSchema>;

export const EMPTY_SITE: AddSiteInput = {
  name: '',
  address: '',
  workType: 'house',
  floorsAboveGround: 1,
  startDate: '',
  budget: '',
};
