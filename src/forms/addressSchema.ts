import { z } from 'zod';

/**
 * Address fields used by every signup form. Error messages are i18n keys.
 * Spread into a form schema: z.object({ ...addressShape, ... }).
 */
export const addressShape = {
  address: z.string().trim().min(5, { message: 'forms.errors.address' }),
  city: z.string().trim().min(2, { message: 'forms.errors.required' }),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, { message: 'forms.errors.pincode' }),
  district: z.string().trim().min(2, { message: 'forms.errors.required' }),
  state: z.string().trim().min(2, { message: 'forms.errors.required' }),
};

export type AddressFieldName = keyof typeof addressShape;

export const EMPTY_ADDRESS: Record<AddressFieldName, string> = {
  address: '',
  city: '',
  pincode: '',
  district: '',
  state: '',
};
