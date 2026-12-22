import { z } from 'zod';

import { NEED_KINDS } from '../constants/network';

/** Error messages are i18n keys so the screen can show them in any language. */
export const alertSettingsSchema = z.object({
  kinds: z.array(z.enum(NEED_KINDS)).min(1, { message: 'network.alerts.errors.kinds' }),
  distanceKm: z.number().int().positive().nullable(),
  channels: z.object({ app: z.boolean(), whatsapp: z.boolean(), sms: z.boolean() }),
});

export type AlertSettingsValues = z.output<typeof alertSettingsSchema>;
