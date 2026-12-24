import { z } from 'zod';

import { COMPANY_SECTORS, INDIAN_STATES, OFFICER_LEVELS } from '@/features/network';

import { COMPANY_TYPES, MAX_OFFICERS } from '../constants/companyAccount';

/** GSTIN: 2-digit state code, PAN (5 letters, 4 digits, 1 letter), entity number, Z, check character. */
const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Error messages are i18n keys so the screen can show them in any language. */
export const officerSchema = z.object({
  name: z.string().trim().min(2, { message: 'companySignup.errors.officerName' }),
  level: z.enum(OFFICER_LEVELS),
  email: z.string().trim().toLowerCase().email({ message: 'companySignup.errors.email' }),
  /** Whether they agreed to be listed in the Company Directory. */
  listed: z.boolean(),
});

export const companySignupSchema = z
  .object({
    companyName: z
      .string()
      .trim()
      .min(2, { message: 'companySignup.errors.companyName' }),
    companyType: z.enum(COMPANY_TYPES),
    gstin: z
      .string()
      .trim()
      .toUpperCase()
      .regex(GSTIN_PATTERN, { message: 'companySignup.errors.gstin' }),
    headOffice: z.string().trim().min(3, { message: 'companySignup.errors.headOffice' }),
    sectors: z
      .array(z.enum(COMPANY_SECTORS))
      .min(1, { message: 'companySignup.errors.sectors' }),
    states: z
      .array(z.enum(INDIAN_STATES))
      .min(1, { message: 'companySignup.errors.states' }),
    /** The first officer is the person registering, who becomes the company admin. */
    officers: z.array(officerSchema).min(1).max(MAX_OFFICERS),
  })
  .superRefine((values, ctx) => {
    const seen = new Set<string>();
    values.officers.forEach((officer, index) => {
      const email = officer.email.trim().toLowerCase();
      if (seen.has(email)) {
        ctx.addIssue({
          code: 'custom',
          path: ['officers', index, 'email'],
          message: 'companySignup.errors.duplicateEmail',
        });
      }
      seen.add(email);
    });
  });

export type CompanySignupInput = z.input<typeof companySignupSchema>;
export type CompanySignupValues = z.output<typeof companySignupSchema>;
export type OfficerInput = z.input<typeof officerSchema>;

export const NEW_OFFICER: OfficerInput = {
  name: '',
  level: 'projectManager',
  email: '',
  listed: false,
};

export const EMPTY_COMPANY_SIGNUP: CompanySignupInput = {
  companyName: '',
  companyType: 'privateLimited',
  gstin: '',
  headOffice: '',
  sectors: [],
  states: [],
  officers: [{ ...NEW_OFFICER, level: 'procurementHead', listed: true }],
};

/** The step 1 fields, checked before moving on to officers. */
export const STEP_ONE_FIELDS = [
  'companyName',
  'companyType',
  'gstin',
  'headOffice',
  'sectors',
  'states',
  'officers.0.name',
  'officers.0.level',
  'officers.0.email',
] as const;
