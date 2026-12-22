import { z } from 'zod';

import { toIsoDate } from '@/utils/date';

import {
  DEFAULT_UNITS,
  MATERIAL_UNITS,
  QUANTITY_LIMITS,
  RATE_LIMITS,
  SITE_MATERIALS,
} from '../constants/materials';

/** Error messages are i18n keys so the screen can show them in any language. */
export const materialReceiptSchema = z.object({
  material: z.enum(SITE_MATERIALS),
  quantity: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, { message: 'materials.errors.quantity' })
    .transform(Number)
    .refine(
      quantity => quantity >= QUANTITY_LIMITS.min && quantity <= QUANTITY_LIMITS.max,
      { message: 'materials.errors.quantity' },
    ),
  unit: z.enum(MATERIAL_UNITS),
  supplier: z.string().trim().min(2, { message: 'materials.errors.supplier' }).max(80),
  rate: z
    .string()
    .trim()
    .regex(/^\d+$/, { message: 'materials.errors.rate' })
    .transform(Number)
    .refine(rate => rate >= RATE_LIMITS.min && rate <= RATE_LIMITS.max, {
      message: 'materials.errors.rate',
    }),
  receivedBy: z.string().trim().max(60),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'materials.errors.date' })
    .refine(date => date <= toIsoDate(new Date()), { message: 'materials.errors.date' }),
});

export type MaterialReceiptInput = z.input<typeof materialReceiptSchema>;
export type MaterialReceiptValues = z.output<typeof materialReceiptSchema>;

export function emptyMaterialReceipt(today: Date = new Date()): MaterialReceiptInput {
  return {
    material: 'cement',
    quantity: '',
    unit: DEFAULT_UNITS.cement,
    supplier: '',
    rate: '',
    receivedBy: '',
    date: toIsoDate(today),
  };
}
