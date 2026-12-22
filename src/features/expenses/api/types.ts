import type { ExpensePaymentMethod, ExpenseType } from '../constants/expenses';

/** Money spent on a site and written down by hand. */
export interface Expense {
  id: string;
  siteId: string;
  type: ExpenseType;
  amount: number;
  paidTo: string;
  /** ISO date. */
  date: string;
  method: ExpensePaymentMethod;
}

/**
 * One line in the site's spending: either an expense written down by hand
 * or a material delivery from the material log.
 */
export interface SpendingItem {
  id: string;
  type: ExpenseType;
  title: string;
  amount: number;
  date: string;
  source: 'expense' | 'material';
}
