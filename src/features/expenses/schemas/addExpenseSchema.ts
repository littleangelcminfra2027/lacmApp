import { z } from 'zod';

import { toIsoDate } from '@/utils/date';

import { EXPENSE_LIMITS, EXPENSE_TYPES, PAYMENT_METHODS } from '../constants/expenses';

/** Error messages are i18n keys so the screen can show them in any language. */
export const addExpenseSchema = z.object({
  type: z.enum(EXPENSE_TYPES),
  amount: z
    .string()
    .trim()
    .regex(/^\d+$/, { message: 'expenses.errors.amount' })
    .transform(Number)
    .refine(amount => amount >= EXPENSE_LIMITS.min && amount <= EXPENSE_LIMITS.max, {
      message: 'expenses.errors.amount',
    }),
  paidTo: z.string().trim().min(2, { message: 'expenses.errors.paidTo' }).max(80),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'expenses.errors.date' })
    .refine(date => date <= toIsoDate(new Date()), { message: 'expenses.errors.date' }),
  method: z.enum(PAYMENT_METHODS),
});

export type AddExpenseInput = z.input<typeof addExpenseSchema>;
export type AddExpenseValues = z.output<typeof addExpenseSchema>;

export function emptyExpense(today: Date = new Date()): AddExpenseInput {
  return {
    type: 'other',
    amount: '',
    paidTo: '',
    date: toIsoDate(today),
    method: 'cash',
  };
}
