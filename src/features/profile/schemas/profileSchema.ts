import { z } from 'zod';

/** Error messages are i18n keys so the screen can show them in any language. */
export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'profile.edit.errors.name' })
    .max(60, { message: 'profile.edit.errors.name' }),
  area: z
    .string()
    .trim()
    .min(2, { message: 'profile.edit.errors.area' })
    .max(80, { message: 'profile.edit.errors.area' }),
  email: z.union([
    z.literal(''),
    z.string().trim().email({ message: 'profile.edit.errors.email' }),
  ]),
});

export type ProfileValues = z.output<typeof profileSchema>;
