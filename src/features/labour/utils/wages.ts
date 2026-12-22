import { parseIsoDate, toIsoDate } from '@/utils/date';

import { DAYS_WORKED, PAYDAY, WEEK_STARTS_ON } from '../constants/labour';
import type { Advance, AttendanceEntry, SiteWorker } from '../api/types';

/** The Monday (ISO date) of the week that holds `isoDate`. */
export function weekStartOf(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  const daysSinceStart = (date.getDay() - WEEK_STARTS_ON + 7) % 7;
  date.setDate(date.getDate() - daysSinceStart);
  return toIsoDate(date);
}

/** `isoDate` moved by whole days. */
export function addDays(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** First and last day of the week starting on `weekStart`. */
export function weekRange(weekStart: string): { from: string; to: string } {
  return { from: weekStart, to: addDays(weekStart, 6) };
}

/** Payday (Saturday) of the week starting on `weekStart`. */
export function paydayOf(weekStart: string): string {
  return addDays(weekStart, (PAYDAY - WEEK_STARTS_ON + 7) % 7);
}

export interface WorkerWages {
  worker: SiteWorker;
  daysWorked: number;
  earned: number;
  advance: number;
  /** Earned minus advance. Negative when the advance was more than the week's wages. */
  due: number;
}

export interface WeeklyWages {
  rows: WorkerWages[];
  totalDays: number;
  totalEarned: number;
  totalAdvance: number;
  totalDue: number;
}

/**
 * Adds up one week's wages per worker: days worked times the daily rate,
 * less any advance paid that week.
 */
export function weeklyWages(
  workers: readonly SiteWorker[],
  attendance: readonly AttendanceEntry[],
  advances: readonly Advance[],
): WeeklyWages {
  const rows = workers.map(worker => {
    const daysWorked = attendance
      .filter(entry => entry.workerId === worker.id)
      .reduce((sum, entry) => sum + DAYS_WORKED[entry.mark], 0);
    const advance = advances
      .filter(item => item.workerId === worker.id)
      .reduce((sum, item) => sum + item.amount, 0);
    const earned = Math.round(daysWorked * worker.dailyRate);
    return { worker, daysWorked, earned, advance, due: earned - advance };
  });

  return {
    rows,
    totalDays: rows.reduce((sum, row) => sum + row.daysWorked, 0),
    totalEarned: rows.reduce((sum, row) => sum + row.earned, 0),
    totalAdvance: rows.reduce((sum, row) => sum + row.advance, 0),
    totalDue: rows.reduce((sum, row) => sum + row.due, 0),
  };
}
