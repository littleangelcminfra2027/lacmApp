import { toIsoDate } from '@/utils/date';

import { EXPENSE_GROUPS, GROUP_OF, type ExpenseGroup } from '../constants/expenses';
import type { SpendingItem } from '../api/types';

/** First and last ISO day of the month that holds `isoDate`. */
export function monthRange(isoDate: string): { from: string; to: string } {
  const [year = 0, month = 1] = isoDate.split('-').map(Number);
  return {
    from: toIsoDate(new Date(year, month - 1, 1)),
    to: toIsoDate(new Date(year, month, 0)),
  };
}

/** The first day of the month `step` months away, as an ISO date. */
export function shiftMonth(isoDate: string, step: number): string {
  const [year = 0, month = 1] = isoDate.split('-').map(Number);
  return toIsoDate(new Date(year, month - 1 + step, 1));
}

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
