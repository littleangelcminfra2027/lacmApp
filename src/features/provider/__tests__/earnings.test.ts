import type { Earning } from '../api/types';
import { monthEarnings } from '../utils/earnings';

function earning(overrides: Partial<Earning>): Earning {
  return {
    id: 'er',
    title: 'Plaster',
    area: 'Mansarovar',
    customerName: 'Anil Sharma',
    customerPhone: '+910000000401',
    amount: 1000,
    workDate: '2026-12-10',
    dueDate: '2026-12-12',
    paidOn: '2026-12-10',
    remindedOn: null,
    ...overrides,
  };
}

describe('monthEarnings', () => {
  const earnings = [
    earning({ id: 'a', amount: 4500, workDate: '2026-12-03', paidOn: '2026-12-03' }),
    earning({ id: 'b', amount: 6300, workDate: '2026-12-12', paidOn: '2026-12-14' }),
    earning({
      id: 'c',
      amount: 2000,
      workDate: '2026-12-16',
      dueDate: '2026-12-18',
      paidOn: null,
    }),
    earning({
      id: 'd',
      amount: 1200,
      workDate: '2026-12-20',
      dueDate: '2026-12-20',
      paidOn: null,
    }),
    earning({ id: 'e', amount: 9600, workDate: '2026-11-28', paidOn: '2026-11-30' }),
  ];

  it('adds up the month, paid or not, in four weekly bars', () => {
    const summary = monthEarnings(earnings, '2026-12-22');
    expect(summary.total).toBe(14000);
    expect(summary.completedCount).toBe(4);
    expect(summary.weeks).toEqual([
      { firstDay: 1, lastDay: 7, amount: 4500 },
      { firstDay: 8, lastDay: 14, amount: 6300 },
      { firstDay: 15, lastDay: 21, amount: 3200 },
      { firstDay: 22, lastDay: 31, amount: 0 },
    ]);
  });

  it('ends the last bar on the last day of a short month', () => {
    const summary = monthEarnings(earnings, '2027-02-01');
    expect(summary.weeks[3]).toEqual({ firstDay: 22, lastDay: 28, amount: 0 });
    expect(summary.total).toBe(0);
  });

  it('lists unpaid work by due date and the latest payments first', () => {
    const summary = monthEarnings(earnings, '2026-12-22');
    expect(summary.pendingTotal).toBe(3200);
    expect(summary.pending.map(item => item.id)).toEqual(['c', 'd']);
    expect(summary.recentlyPaid.map(item => item.id)).toEqual(['b', 'a', 'e']);
  });
});
