import { z } from 'zod';

import {
  DAY_RATE_LINES,
  MAX_DURATION_MONTHS,
  MAX_LINE_QUANTITY,
  PAYMENT_TERMS_DAYS,
  REQUIREMENT_LINES,
  type RequirementLine,
} from '../constants/companyAccount';

/** "1,200" -> 1200; anything that isn't a whole positive amount -> NaN. */
function parseRupees(text: string): number {
  const amount = Number(text.replace(/,/g, ''));
  return Number.isInteger(amount) && amount > 0 ? amount : Number.NaN;
}

const quantitySchema = z.number().int().min(0).max(MAX_LINE_QUANTITY);

/** Error messages are i18n keys so the screen can show them in any language. */
export const postRequirementSchema = z
  .object({
    projectId: z.string().min(1, { message: 'postRequirement.errors.project' }),
    siteLocation: z
      .string()
      .trim()
      .min(3, { message: 'postRequirement.errors.siteLocation' }),
    quantities: z.object(
      Object.fromEntries(REQUIREMENT_LINES.map(line => [line, quantitySchema])) as Record<
        RequirementLine,
        typeof quantitySchema
      >,
    ),
    startsOn: z.string().min(1, { message: 'postRequirement.errors.startsOn' }),
    durationMonths: z.number().int().min(1).max(MAX_DURATION_MONTHS),
    /** Typed as text; checked and turned into numbers below. */
    rateMin: z.string().trim(),
    rateMax: z.string().trim(),
    paymentDays: z.union(PAYMENT_TERMS_DAYS.map(days => z.literal(days))),
  })
  .superRefine((values, ctx) => {
    if (REQUIREMENT_LINES.every(line => values.quantities[line] === 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['quantities'],
        message: 'postRequirement.errors.quantities',
      });
    }
    if (DAY_RATE_LINES.every(line => values.quantities[line] === 0)) {
      return;
    }
    const min = parseRupees(values.rateMin);
    const max = parseRupees(values.rateMax);
    if (Number.isNaN(min)) {
      ctx.addIssue({
        code: 'custom',
        path: ['rateMin'],
        message: 'postRequirement.errors.rate',
      });
    }
    if (Number.isNaN(max)) {
      ctx.addIssue({
        code: 'custom',
        path: ['rateMax'],
        message: 'postRequirement.errors.rate',
      });
    } else if (!Number.isNaN(min) && max < min) {
      ctx.addIssue({
        code: 'custom',
        path: ['rateMax'],
        message: 'postRequirement.errors.rateOrder',
      });
    }
  })
  .transform(({ rateMin, rateMax, ...values }) => {
    const paysByDay = DAY_RATE_LINES.some(line => values.quantities[line] > 0);
    return {
      ...values,
      /** The day rate range for labour, or null when no labour is asked for. */
      dayRate: paysByDay
        ? { min: parseRupees(rateMin), max: parseRupees(rateMax) }
        : null,
    };
  });

export type PostRequirementInput = z.input<typeof postRequirementSchema>;
export type PostRequirementValues = z.output<typeof postRequirementSchema>;

export const EMPTY_REQUIREMENT: PostRequirementInput = {
  projectId: '',
  siteLocation: '',
  quantities: {
    labour: 0,
    operators: 0,
    dumpers: 0,
    hydra: 0,
    campers: 0,
    contractors: 0,
  },
  startsOn: '',
  durationMonths: 3,
  rateMin: '',
  rateMax: '',
  paymentDays: 30,
};
