import { z } from 'zod';

import { MATERIAL_UNITS, SITE_MATERIALS } from '@/features/materials';

const usedMaterialSchema = z.object({
  material: z.enum(SITE_MATERIALS),
  quantity: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, { message: 'reports.errors.quantity' })
    .transform(Number)
    .refine(quantity => quantity > 0, { message: 'reports.errors.quantity' }),
  unit: z.enum(MATERIAL_UNITS),
});

/** Error messages are i18n keys so the screen can show them in any language. */
export const dailyReportSchema = z.object({
  workDone: z.string().trim().min(5, { message: 'reports.errors.workDone' }).max(1000),
  issues: z.string().trim().max(1000),
  materialUsed: z.array(usedMaterialSchema),
});

export type DailyReportInput = z.input<typeof dailyReportSchema>;
export type DailyReportValues = z.output<typeof dailyReportSchema>;
export type UsedMaterialInput = DailyReportInput['materialUsed'][number];

export const EMPTY_DAILY_REPORT: DailyReportInput = {
  workDone: '',
  issues: '',
  materialUsed: [],
};
