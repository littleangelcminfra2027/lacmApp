export const USER_ROLES = [
  'customer',
  'worker',
  'machine_owner',
  'supplier',
  'company',
  'company_officer',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

/** Roles that fill in a signup form after choosing the role, before Home. */
export const ROLES_WITH_SIGNUP: readonly UserRole[] = [
  'worker',
  'machine_owner',
  'supplier',
  'company',
];

/** Roles that offer work, machines or material and get requests from customers. */
export const PROVIDER_ROLES: readonly UserRole[] = [
  'worker',
  'machine_owner',
  'supplier',
];

export function isProviderRole(role: UserRole | null): boolean {
  return role !== null && PROVIDER_ROLES.includes(role);
}

export function roleNeedsSignup(role: UserRole): boolean {
  return ROLES_WITH_SIGNUP.includes(role);
}

export interface AuthUser {
  id: string;
  /** Ten-digit Indian mobile number without the country code. */
  phone: string;
}
