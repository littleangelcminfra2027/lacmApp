import { z } from 'zod';

import { APPLICANT_ROLES, NEED_KINDS, ROLE_NEED_KINDS } from '../constants/network';

/** Error messages are i18n keys so the screen can show them in any language. */
const lineSchema = z.object({
  needId: z.string(),
  kind: z.enum(NEED_KINDS),
  quantity: z.number().int().min(0),
  /** Typed as text; checked and turned into a number below. */
  rate: z.string().trim(),
});

export const applicationSchema = z
  .object({
    role: z.enum(APPLICANT_ROLES),
    lines: z.array(lineSchema),
    availableFrom: z.string().min(1, { message: 'network.apply.errors.date' }),
  })
  .superRefine((values, ctx) => {
    const kinds = ROLE_NEED_KINDS[values.role];
    const offered = values.lines.filter(
      line => kinds.includes(line.kind) && line.quantity > 0,
    );
    if (offered.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['lines'],
        message: 'network.apply.errors.nothingOffered',
      });
    }
    values.lines.forEach((line, index) => {
      if (!offered.includes(line)) {
        return;
      }
      const rate = Number(line.rate.replace(/,/g, ''));
      if (!Number.isFinite(rate) || rate <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['lines', index, 'rate'],
          message: 'network.apply.errors.rate',
        });
      }
    });
  })
  .transform(values => {
    const kinds = ROLE_NEED_KINDS[values.role];
    return {
      role: values.role,
      availableFrom: values.availableFrom,
      lines: values.lines
        .filter(line => kinds.includes(line.kind) && line.quantity > 0)
        .map(line => ({
          needId: line.needId,
          quantity: line.quantity,
          rate: Number(line.rate.replace(/,/g, '')),
        })),
    };
  });

export type ApplicationInput = z.input<typeof applicationSchema>;
export type ApplicationValues = z.output<typeof applicationSchema>;
