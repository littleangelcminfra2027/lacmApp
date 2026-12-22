import type { ColorName } from '@/theme';

/** Kinds of expense, as chips on "Add expense" (design screen 63). */
export const EXPENSE_TYPES = [
  'labour',
  'material',
  'machine',
  'transport',
  'food',
  'other',
] as const;
export type ExpenseType = (typeof EXPENSE_TYPES)[number];

/** The four groups the monthly breakdown shows (design screen 30). */
export const EXPENSE_GROUPS = ['material', 'labour', 'machine', 'other'] as const;
export type ExpenseGroup = (typeof EXPENSE_GROUPS)[number];

export const GROUP_OF: Record<ExpenseType, ExpenseGroup> = {
  labour: 'labour',
  material: 'material',
  machine: 'machine',
  transport: 'other',
  food: 'other',
  other: 'other',
};

export const GROUP_COLORS: Record<ExpenseGroup, ColorName> = {
  material: 'primary',
  labour: 'accent',
  machine: 'primaryLight',
  other: 'borderStrong',
};

export const PAYMENT_METHODS = ['cash', 'upi', 'bank'] as const;
export type ExpensePaymentMethod = (typeof PAYMENT_METHODS)[number];

export const EXPENSE_LIMITS = { min: 1, max: 10000000 } as const;
