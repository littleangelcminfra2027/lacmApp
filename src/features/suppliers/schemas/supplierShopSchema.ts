import { z } from 'zod';

import { addressShape, EMPTY_ADDRESS } from '@/forms';

import {
  DELIVERY_RADIUS_OPTIONS_KM,
  SUPPLIER_PRODUCTS,
  WEEK_DAYS,
} from '../constants/products';

/** GSTIN: 2-digit state code, PAN, entity number, "Z", check character. */
const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Error messages are i18n keys so the screen can show them in any language. */
export const supplierShopSchema = z
  .object({
    shopName: z.string().trim().min(2, { message: 'forms.errors.required' }),
    ownerName: z.string().trim().min(2, { message: 'forms.errors.required' }),
    /** Optional: an empty field means the shop has no GST number. */
    gstNumber: z
      .string()
      .trim()
      .toUpperCase()
      .refine(gst => gst === '' || GSTIN_PATTERN.test(gst), {
        message: 'supplierSignup.errors.gst',
      }),
    products: z
      .array(z.enum(SUPPLIER_PRODUCTS))
      .min(1, { message: 'supplierSignup.errors.products' }),
    deliveryRadiusKm: z.union(DELIVERY_RADIUS_OPTIONS_KM.map(km => z.literal(km))),
    openDays: z
      .array(z.union(WEEK_DAYS.map(day => z.literal(day))))
      .min(1, { message: 'supplierSignup.errors.days' }),
    opensAtHour: z.number().int().min(0).max(23),
    closesAtHour: z.number().int().min(0).max(23),
    ...addressShape,
  })
  .refine(shop => shop.closesAtHour > shop.opensAtHour, {
    path: ['closesAtHour'],
    message: 'supplierSignup.errors.hours',
  });

export type SupplierShopInput = z.input<typeof supplierShopSchema>;
export type SupplierShopValues = z.output<typeof supplierShopSchema>;

export const EMPTY_SUPPLIER_SHOP: SupplierShopInput = {
  shopName: '',
  ownerName: '',
  gstNumber: '',
  products: [],
  deliveryRadiusKm: 20,
  openDays: [1, 2, 3, 4, 5, 6],
  opensAtHour: 9,
  closesAtHour: 20,
  ...EMPTY_ADDRESS,
};
