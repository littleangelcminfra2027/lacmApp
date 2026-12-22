import { z } from 'zod';

import { isValidIndianMobile, normalizeIndianMobile } from '@/utils/phone';

/**
 * The error text is an i18n key, so the screen can show it in the user's
 * language.
 */
export const phoneFormSchema = z.object({
  phone: z
    .string()
    .transform(normalizeIndianMobile)
    .refine(isValidIndianMobile, { message: 'auth.errors.invalidPhone' }),
});

export type PhoneFormInput = z.input<typeof phoneFormSchema>;
export type PhoneFormValues = z.output<typeof phoneFormSchema>;
