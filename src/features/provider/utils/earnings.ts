import { monthRange } from '@/utils/date';

import { RECENTLY_PAID_COUNT } from '../constants/provider';
import type { Earning } from '../api/types';

export interface WeekTotal {
  /** First and last day of the month in this bar, e.g. 1 and 7. */
  firstDay: number;
  lastDay: number;
  amount: number;
}

export interface MonthEarnings {
  /** Everything finished in the month, paid or not. */
  total: number;
  /** Bars for days 1-7, 8-14, 15-21 and 22 to the month's end. */
  weeks: WeekTotal[];
  completedCount: number;
  /** Unpaid work from any month, as money owed doesn't reset monthly. */
  pendingTotal: number;
  /** Unpaid work, the oldest due date first. */
  pending: Earning[];
  /** The latest paid work, newest payment first. */
  recentlyPaid: Earning[];
}

const WEEK_STARTS = [1, 8, 15, 22];

function dayOfMonth(isoDate: string): number {
  return Number(isoDate.slice(8, 10));
}

/** The earnings screen's numbers for the month that holds `monthIsoDate`. */
export function monthEarnings(
  earnings: readonly Earning[],
  monthIsoDate: string,
): MonthEarnings {
  const { from, to } = monthRange(monthIsoDate);
  const inMonth = earnings.filter(item => item.workDate >= from && item.workDate <= to);
  const monthLength = dayOfMonth(to);

  const weeks = WEEK_STARTS.map((firstDay, index) => {
    const lastDay = (WEEK_STARTS[index + 1] ?? monthLength + 1) - 1;
    const amount = inMonth
      .filter(item => {
        const day = dayOfMonth(item.workDate);
        return day >= firstDay && day <= lastDay;
      })
      .reduce((sum, item) => sum + item.amount, 0);
    return { firstDay, lastDay, amount };
  });

  const pending = earnings
    .filter(item => item.paidOn === null)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const recentlyPaid = earnings
    .filter(item => item.paidOn !== null)
    .sort((a, b) => (b.paidOn ?? '').localeCompare(a.paidOn ?? ''))
    .slice(0, RECENTLY_PAID_COUNT);

  return {
    total: inMonth.reduce((sum, item) => sum + item.amount, 0),
    weeks,
    completedCount: inMonth.length,
    pendingTotal: pending.reduce((sum, item) => sum + item.amount, 0),
    pending,
    recentlyPaid,
  };
}
