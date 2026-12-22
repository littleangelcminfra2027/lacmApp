import { toIsoDate } from '@/utils/date';

import type { AttendanceMark } from '../constants/labour';
import { addDays, weekStartOf } from '../utils/wages';
import type { Advance, AttendanceEntry, SiteWorker } from './types';

/**
 * Labour on the sample site "Kumawat Villa" (site-1), matching design
 * screens 26 and 27. Names are placeholders and phone numbers are dummies.
 */
const SITE_ID = 'site-1';

export function createSampleWorkers(): SiteWorker[] {
  return [
    { id: 'sw-1', name: 'Ramesh Kumawat', skill: 'mason', dailyRate: 900 },
    { id: 'sw-2', name: 'Mahendra Jangid', skill: 'carpenter', dailyRate: 850 },
    { id: 'sw-3', name: 'Bhanwar Lal', skill: 'helper', dailyRate: 550 },
    { id: 'sw-4', name: 'Gopal Meena', skill: 'barBender', dailyRate: 750 },
    { id: 'sw-5', name: 'Sita Devi', skill: 'helper', dailyRate: 550 },
    { id: 'sw-6', name: 'Kailash Saini', skill: 'electrician', dailyRate: 950 },
  ].map((worker, index) => ({
    ...worker,
    siteId: SITE_ID,
    skill: worker.skill as SiteWorker['skill'],
    phone: `+9100000001${String(index).padStart(2, '0')}`,
  }));
}

/** One pattern per worker, Monday to Saturday; Sunday is off. */
const WEEK_PATTERNS: Record<string, AttendanceMark[]> = {
  'sw-1': ['present', 'present', 'present', 'present', 'present', 'present'],
  'sw-2': ['present', 'present', 'half', 'present', 'present', 'present'],
  'sw-3': ['present', 'present', 'present', 'present', 'present', 'present'],
  'sw-4': ['present', 'absent', 'present', 'half', 'present', 'half'],
  'sw-5': ['present', 'present', 'present', 'absent', 'present', 'present'],
  'sw-6': ['absent', 'present', 'present', 'absent', 'present', 'absent'],
};

/**
 * Attendance for this week and last week, up to yesterday, so today is left
 * for the user to mark.
 */
export function createSampleAttendance(today: Date = new Date()): AttendanceEntry[] {
  const todayIso = toIsoDate(today);
  const lastWeekStart = addDays(weekStartOf(todayIso), -7);
  const entries: AttendanceEntry[] = [];
  for (let offset = 0; offset < 14; offset += 1) {
    const date = addDays(lastWeekStart, offset);
    const dayOfWeek = offset % 7;
    if (date >= todayIso || dayOfWeek === 6) {
      continue;
    }
    for (const [workerId, pattern] of Object.entries(WEEK_PATTERNS)) {
      const mark = pattern[dayOfWeek];
      if (mark) {
        entries.push({ workerId, date, mark });
      }
    }
  }
  return entries;
}

export function createSampleAdvances(today: Date = new Date()): Advance[] {
  const weekStart = weekStartOf(toIsoDate(today));
  const advance = (
    id: string,
    workerId: string,
    amount: number,
    method: Advance['method'],
  ) => ({
    id,
    siteId: SITE_ID,
    workerId,
    amount,
    date: weekStart,
    method,
    note: '',
  });
  return [
    advance('adv-1', 'sw-1', 1000, 'upi'),
    advance('adv-2', 'sw-3', 500, 'cash'),
    advance('adv-3', 'sw-4', 1000, 'upi'),
    advance('adv-4', 'sw-6', 500, 'cash'),
  ];
}
