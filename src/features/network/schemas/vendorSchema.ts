import { z } from 'zod';

import { VENDOR_SUPPLIES } from '../constants/network';

const fleetCount = z.number().int().min(0).max(999);

/** Error messages are i18n keys so the screen can show them in any language. */
export const vendorSchema = z
  .object({
    supplies: z
      .array(z.enum(VENDOR_SUPPLIES))
      .min(1, { message: 'network.vendor.errors.supplies' }),
    fleet: z.object({
      dumpers: fleetCount,
      hydra: fleetCount,
      campers: fleetCount,
      excavators: fleetCount,
    }),
    businessName: z
      .string()
      .trim()
      .min(2, { message: 'network.vendor.errors.businessName' }),
    baseLocation: z
      .string()
      .trim()
      .min(2, { message: 'network.vendor.errors.baseLocation' }),
    workAreas: z.string().trim().min(2, { message: 'network.vendor.errors.workAreas' }),
  })
  .superRefine((values, ctx) => {
    const fleetTotal = Object.values(values.fleet).reduce((sum, count) => sum + count, 0);
    if (values.supplies.includes('machines') && fleetTotal === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['fleet'],
        message: 'network.vendor.errors.fleet',
      });
    }
  });

export type VendorInput = z.input<typeof vendorSchema>;
export type VendorValues = z.output<typeof vendorSchema>;

export const EMPTY_VENDOR: VendorInput = {
  supplies: [],
  fleet: { dumpers: 0, hydra: 0, campers: 0, excavators: 0 },
  businessName: '',
  baseLocation: '',
  workAreas: '',
};
