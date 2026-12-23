import { addDays } from '@/utils/date';

import type { Advance, AttendanceEntry, SiteWorker } from '../api/types';
import { paydayOf, weekRange, weekStartOf, weeklyWages } from '../utils/wages';

const ramesh: SiteWorker = {
  id: 'sw-1',
  siteId: 'site-1',
  name: 'Ramesh Kumawat',
  skill: 'mason',
  dailyRate: 900,
  phone: null,
};
const sita: SiteWorker = { ...ramesh, id: 'sw-5', name: 'Sita Devi', dailyRate: 550 };

describe('wages', () => {
  it('finds the Monday of a week, also from a Sunday', () => {
    expect(weekStartOf('2026-12-16')).toBe('2026-12-14');
    expect(weekStartOf('2026-12-14')).toBe('2026-12-14');
    expect(weekStartOf('2026-12-20')).toBe('2026-12-14');
  });

  it('gives the week range and its Saturday payday', () => {
    expect(weekRange('2026-12-14')).toEqual({ from: '2026-12-14', to: '2026-12-20' });
    expect(paydayOf('2026-12-14')).toBe('2026-12-19');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('adds up days, wages and advances per worker', () => {
    const attendance: AttendanceEntry[] = [
      { workerId: 'sw-1', date: '2026-12-14', mark: 'present' },
      { workerId: 'sw-1', date: '2026-12-15', mark: 'half' },
      { workerId: 'sw-1', date: '2026-12-16', mark: 'absent' },
      { workerId: 'sw-5', date: '2026-12-14', mark: 'present' },
    ];
    const advances: Advance[] = [
      {
        id: 'adv-1',
        siteId: 'site-1',
        workerId: 'sw-5',
        amount: 1000,
        date: '2026-12-14',
        method: 'cash',
        note: '',
      },
    ];

    const wages = weeklyWages([ramesh, sita], attendance, advances);

    expect(wages.rows[0]).toMatchObject({
      daysWorked: 1.5,
      earned: 1350,
      advance: 0,
      due: 1350,
    });
    // An advance bigger than the week's wages leaves a negative balance.
    expect(wages.rows[1]).toMatchObject({
      daysWorked: 1,
      earned: 550,
      advance: 1000,
      due: -450,
    });
    expect(wages).toMatchObject({
      totalDays: 2.5,
      totalEarned: 1900,
      totalAdvance: 1000,
      totalDue: 900,
    });
  });
});
