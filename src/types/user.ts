export const USER_ROLES = [
  'customer',
  'worker',
  'machine_owner',
  'supplier',
  'company',
  'company_officer',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface AuthUser {
  id: string;
  /** Ten-digit Indian mobile number without the country code. */
  phone: string;
}
