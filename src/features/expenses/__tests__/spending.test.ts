import type { SpendingItem } from '../api/types';
import { monthRange, shiftMonth } from '@/utils/date';

import { monthSpending } from '../utils/spending';

function item(id: string, type: SpendingItem['type'], amount: number, date: string) {
  return { id, type, title: id, amount, date, source: 'expense' as const };
}

describe('spending', () => {
  it('finds the days of a month, also in February of a leap year', () => {
    expect(monthRange('2026-12-16')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(monthRange('2028-02-10')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
    expect(shiftMonth('2026-12-16', 1)).toBe('2027-01-01');
  });

  it('sums a month by group and lists its lines newest first', () => {
    const spending = monthSpending(
      [
        item('cement', 'material', 6000, '2026-12-16'),
        item('wages', 'labour', 3000, '2026-12-13'),
        item('tea', 'food', 500, '2026-12-14'),
        item('transport', 'transport', 500, '2026-12-10'),
        item('november', 'machine', 9999, '2026-11-30'),
      ],
      '2026-12-01',
    );

    expect(spending.total).toBe(10000);
    expect(spending.groups).toEqual([
      { group: 'material', amount: 6000, percent: 60 },
      { group: 'labour', amount: 3000, percent: 30 },
      { group: 'machine', amount: 0, percent: 0 },
      { group: 'other', amount: 1000, percent: 10 },
    ]);
    expect(spending.items.map(line => line.id)).toEqual([
      'cement',
      'tea',
      'wages',
      'transport',
    ]);
  });
});
