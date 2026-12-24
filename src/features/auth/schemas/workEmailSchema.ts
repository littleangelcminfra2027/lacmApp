import { z } from 'zod';

/** Error messages are i18n keys so the screen can show them in any language. */
export const workEmailSchema = z.object({
  email: z.string().trim().toLowerCase().email({ message: 'companyLogin.errors.email' }),
});

export type WorkEmailInput = z.input<typeof workEmailSchema>;
export type WorkEmailValues = z.output<typeof workEmailSchema>;
