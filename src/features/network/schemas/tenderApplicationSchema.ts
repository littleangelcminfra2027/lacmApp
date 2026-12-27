import { z } from 'zod';

import { parseCrore } from '@/utils/money';

/** Error messages are i18n keys so the screen can show them in any language. */
export const tenderApplicationSchema = z.object({
  /** Typed as text in crore, e.g. "24.5". */
  priceCrore: z
    .string()
    .trim()
    .transform(parseCrore)
    .refine(value => !Number.isNaN(value), {
      message: 'network.tenderApply.errors.price',
    }),
  availableFrom: z.string().min(1, { message: 'network.apply.errors.date' }),
});

export type TenderApplicationInput = z.input<typeof tenderApplicationSchema>;
export type TenderApplicationValues = z.output<typeof tenderApplicationSchema>;

export const EMPTY_TENDER_APPLICATION: TenderApplicationInput = {
  priceCrore: '',
  availableFrom: '',
};
