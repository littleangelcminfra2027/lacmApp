import { z } from 'zod';

import {
  MAX_SKILLS,
  SKILL_IDS,
  WORK_RADIUS_OPTIONS_KM,
  type SkillId,
} from '../constants/skills';

/** Error messages are i18n keys so the screen can show them in any language. */
export const workerProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { message: 'workerSignup.errors.name' })
    .max(60, { message: 'workerSignup.errors.name' }),
  skills: z
    .array(z.enum(SKILL_IDS as [SkillId, ...SkillId[]]))
    .min(1, { message: 'workerSignup.errors.skills' })
    .max(MAX_SKILLS, { message: 'workerSignup.errors.skills' }),
  experienceYears: z.number().int().min(0).max(60),
  dailyRate: z
    .string()
    .trim()
    .regex(/^\d+$/, { message: 'workerSignup.errors.rate' })
    .transform(Number)
    .refine(rate => rate >= 100 && rate <= 20000, {
      message: 'workerSignup.errors.rate',
    }),
  workRadiusKm: z.union(WORK_RADIUS_OPTIONS_KM.map(km => z.literal(km))),
  address: z.string().trim().min(5, { message: 'workerSignup.errors.address' }),
  city: z.string().trim().min(2, { message: 'workerSignup.errors.required' }),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, { message: 'workerSignup.errors.pincode' }),
  district: z.string().trim().min(2, { message: 'workerSignup.errors.required' }),
  state: z.string().trim().min(2, { message: 'workerSignup.errors.required' }),
});

export type WorkerProfileInput = z.input<typeof workerProfileSchema>;
export type WorkerProfileValues = z.output<typeof workerProfileSchema>;

export const EMPTY_WORKER_PROFILE: WorkerProfileInput = {
  fullName: '',
  skills: [],
  experienceYears: 0,
  dailyRate: '',
  workRadiusKm: 15,
  address: '',
  city: '',
  pincode: '',
  district: '',
  state: '',
};
