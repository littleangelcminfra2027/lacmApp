import { z } from 'zod';

import { toIsoDate } from '@/utils/date';

import { ADVANCE_LIMITS, PAYMENT_METHODS } from '../constants/labour';

/** Error messages are i18n keys so the screen can show them in any language. */
export const addAdvanceSchema = z.object({
  workerId: z.string().min(1, { message: 'labour.errors.worker' }),
  amount: z
    .string()
    .trim()
    .regex(/^\d+$/, { message: 'labour.errors.advance' })
    .transform(Number)
    .refine(amount => amount >= ADVANCE_LIMITS.min && amount <= ADVANCE_LIMITS.max, {
      message: 'labour.errors.advance',
    }),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'labour.errors.date' })
    .refine(date => date <= toIsoDate(new Date()), { message: 'labour.errors.date' }),
  method: z.enum(PAYMENT_METHODS),
  note: z.string().trim().max(120),
});

export type AddAdvanceInput = z.input<typeof addAdvanceSchema>;
export type AddAdvanceValues = z.output<typeof addAdvanceSchema>;

export function emptyAdvance(workerId = '', today: Date = new Date()): AddAdvanceInput {
  return { workerId, amount: '', date: toIsoDate(today), method: 'cash', note: '' };
}
