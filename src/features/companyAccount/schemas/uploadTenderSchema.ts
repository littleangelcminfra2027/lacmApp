import { z } from 'zod';

import { TENDER_AUDIENCES, TENDER_TYPES } from '@/features/network';
import { parseCrore } from '@/utils/money';

/** Error messages are i18n keys so the screen can show them in any language. */
export const uploadTenderSchema = z.object({
  type: z.enum(TENDER_TYPES),
  title: z.string().trim().min(3, { message: 'uploadTender.errors.title' }),
  projectId: z.string().min(1, { message: 'uploadTender.errors.project' }),
  /** Typed as text in crore, e.g. "42". */
  valueCrore: z
    .string()
    .trim()
    .transform(parseCrore)
    .refine(value => !Number.isNaN(value), { message: 'uploadTender.errors.value' }),
  lastDate: z.string().min(1, { message: 'uploadTender.errors.lastDate' }),
  audience: z.enum(TENDER_AUDIENCES),
});

export type UploadTenderInput = z.input<typeof uploadTenderSchema>;
export type UploadTenderValues = z.output<typeof uploadTenderSchema>;

export const EMPTY_TENDER: UploadTenderInput = {
  type: 'tender',
  title: '',
  projectId: '',
  valueCrore: '',
  lastDate: '',
  audience: 'allVerified',
};
