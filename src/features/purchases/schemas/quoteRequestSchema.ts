import { z } from 'zod';

import { MATERIAL_UNITS } from '@/features/materials';
import { addDays, daysFromToday, toIsoDate } from '@/utils/date';

import {
  CATEGORY_UNITS,
  DELIVERY_WINDOW_DAYS,
  PURCHASE_CATEGORIES,
  QUANTITY_MAX,
  type PurchaseCategory,
} from '../constants/purchases';

/** Error messages are i18n keys so the screen can show them in any language. */
export const quoteRequestSchema = z
  .object({
    category: z.enum(PURCHASE_CATEGORIES),
    item: z.string().trim().min(2, { message: 'purchases.errors.item' }).max(80),
    quantity: z
      .string()
      .trim()
      .regex(/^\d+(\.\d{1,2})?$/, { message: 'purchases.errors.quantity' })
      .transform(Number)
      .refine(quantity => quantity > 0 && quantity <= QUANTITY_MAX, {
        message: 'purchases.errors.quantity',
      }),
    unit: z.enum(MATERIAL_UNITS),
    deliverBy: z.string().refine(
      date => {
        const days = daysFromToday(date);
        return days >= 1 && days <= DELIVERY_WINDOW_DAYS;
      },
      { message: 'purchases.errors.deliverBy' },
    ),
    deliverTo: z
      .string()
      .trim()
      .min(5, { message: 'purchases.errors.deliverTo' })
      .max(200),
  })
  .refine(request => CATEGORY_UNITS[request.category].includes(request.unit), {
    message: 'purchases.errors.unit',
    path: ['unit'],
  });

export type QuoteRequestInput = z.input<typeof quoteRequestSchema>;
export type QuoteRequestValues = z.output<typeof quoteRequestSchema>;

/** Days from today a new request asks delivery by. */
const DEFAULT_DELIVERY_DAYS = 3;

export function defaultUnit(category: PurchaseCategory) {
  // Every category has at least one unit; see CATEGORY_UNITS.
  return CATEGORY_UNITS[category][0] ?? 'pieces';
}

export function emptyQuoteRequest(
  category: PurchaseCategory,
  deliverTo = '',
  today: Date = new Date(),
): QuoteRequestInput {
  return {
    category,
    item: '',
    quantity: '',
    unit: defaultUnit(category),
    deliverBy: addDays(toIsoDate(today), DEFAULT_DELIVERY_DAYS),
    deliverTo,
  };
}
