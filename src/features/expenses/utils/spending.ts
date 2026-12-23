import { monthRange } from '@/utils/date';

import { EXPENSE_GROUPS, GROUP_OF, type ExpenseGroup } from '../constants/expenses';
import type { SpendingItem } from '../api/types';

export interface GroupTotal {
  group: ExpenseGroup;
  amount: number;
  /** Whole percent of the month's total. */
  percent: number;
}

export interface MonthSpending {
  total: number;
  groups: GroupTotal[];
  /** Newest first. */
  items: SpendingItem[];
}

/** Spending for one month: the total, the four groups and every line. */
export function monthSpending(
  items: readonly SpendingItem[],
  monthIsoDate: string,
): MonthSpending {
  const { from, to } = monthRange(monthIsoDate);
  const inMonth = items
    .filter(item => item.date >= from && item.date <= to)
    .sort((a, b) => b.date.localeCompare(a.date));
  const total = inMonth.reduce((sum, item) => sum + item.amount, 0);

  const groups = EXPENSE_GROUPS.map(group => {
    const amount = inMonth
      .filter(item => GROUP_OF[item.type] === group)
      .reduce((sum, item) => sum + item.amount, 0);
    return { group, amount, percent: total > 0 ? Math.round((amount / total) * 100) : 0 };
  });

  return { total, groups, items: inMonth };
}
