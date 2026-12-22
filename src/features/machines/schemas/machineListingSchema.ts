import { z } from 'zod';

import { addressShape, EMPTY_ADDRESS } from '@/forms';

import { MACHINE_TYPES, SERVICE_RADIUS_OPTIONS_KM } from '../constants/machineTypes';

const FIRST_MACHINE_YEAR = 1980;

/** "₹1,100" style whole-rupee amount typed as digits. */
function rupees(message: string) {
  return z
    .string()
    .trim()
    .regex(/^\d+$/, { message })
    .transform(Number)
    .refine(amount => amount >= 100 && amount <= 500000, { message });
}

/** Error messages are i18n keys so the screen can show them in any language. */
export const machineListingSchema = z
  .object({
    machineType: z.enum(MACHINE_TYPES, { message: 'machineSignup.errors.type' }),
    model: z.string().trim().min(2, { message: 'forms.errors.required' }),
    year: z
      .string()
      .trim()
      .regex(/^\d{4}$/, { message: 'machineSignup.errors.year' })
      .transform(Number)
      .refine(year => year >= FIRST_MACHINE_YEAR && year <= new Date().getFullYear(), {
        message: 'machineSignup.errors.year',
      }),
    numberPlate: z
      .string()
      .trim()
      .toUpperCase()
      // Indian plates such as "RJ 14 GB 4521" or "DL1CAB1234".
      .regex(/^[A-Z]{2}\s?\d{1,2}\s?[A-Z]{0,3}\s?\d{4}$/, {
        message: 'machineSignup.errors.plate',
      }),
    ratePerHour: rupees('machineSignup.errors.rate'),
    ratePerDay: rupees('machineSignup.errors.rate'),
    /** Optional: an empty field means the owner doesn't quote per trip. */
    ratePerTrip: z.union([
      z.literal('').transform(() => null),
      rupees('machineSignup.errors.rate'),
    ]),
    operatorIncluded: z.boolean(),
    operatorName: z.string().trim(),
    serviceRadiusKm: z.union(SERVICE_RADIUS_OPTIONS_KM.map(km => z.literal(km))),
    ...addressShape,
  })
  .refine(listing => !listing.operatorIncluded || listing.operatorName.length >= 2, {
    path: ['operatorName'],
    message: 'machineSignup.errors.operator',
  });

export type MachineListingInput = z.input<typeof machineListingSchema>;
export type MachineListingValues = z.output<typeof machineListingSchema>;

export const EMPTY_MACHINE_LISTING: MachineListingInput = {
  machineType: 'jcb',
  model: '',
  year: '',
  numberPlate: '',
  ratePerHour: '',
  ratePerDay: '',
  ratePerTrip: '',
  operatorIncluded: true,
  operatorName: '',
  serviceRadiusKm: 25,
  ...EMPTY_ADDRESS,
};
