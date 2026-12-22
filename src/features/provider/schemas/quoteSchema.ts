import { z } from 'zod';

import { addDays, toIsoDate } from '@/utils/date';

import { MAX_LINE_AMOUNT, MAX_LINE_ITEMS } from '../constants/provider';

const lineItemSchema = z.object({
  title: z.string().trim().min(2, { message: 'provider.errors.itemTitle' }).max(60),
  detail: z.string().trim().max(60),
  amount: z
    .string()
    .trim()
    .regex(/^\d+$/, { message: 'provider.errors.amount' })
    .transform(Number)
    .refine(amount => amount > 0 && amount <= MAX_LINE_AMOUNT, {
      message: 'provider.errors.amount',
    }),
});

/** Error messages are i18n keys so the screen can show them in any language. */
export const quoteSchema = z
  .object({
    lineItems: z
      .array(lineItemSchema)
      .min(1, { message: 'provider.errors.lineItems' })
      .max(MAX_LINE_ITEMS),
    startDate: z.string().min(1),
    finishBy: z.string().min(1),
    note: z.string().trim().max(500),
    validForWeek: z.boolean(),
  })
  .refine(quote => quote.finishBy >= quote.startDate, {
    message: 'provider.errors.finishBy',
    path: ['finishBy'],
  });

export type QuoteInput = z.input<typeof quoteSchema>;
export type QuoteValues = z.output<typeof quoteSchema>;
export type LineItemInput = QuoteInput['lineItems'][number];

export const EMPTY_LINE_ITEM: LineItemInput = { title: '', detail: '', amount: '' };

/** A new quote: one empty line, starting tomorrow, finished by the customer's day. */
export function emptyQuote(dueDate: string, today: Date = new Date()): QuoteInput {
  const tomorrow = addDays(toIsoDate(today), 1);
  return {
    lineItems: [EMPTY_LINE_ITEM],
    startDate: tomorrow,
    finishBy: dueDate > tomorrow ? dueDate : tomorrow,
    note: '',
    validForWeek: true,
  };
}

/** Sum of the line amounts the provider has typed so far; blanks count as 0. */
export function lineItemsTotal(lineItems: readonly LineItemInput[]): number {
  return lineItems.reduce((sum, item) => {
    const amount = Number(item.amount);
    return Number.isFinite(amount) ? sum + amount : sum;
  }, 0);
}
