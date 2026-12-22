import {
  daysFromToday,
  formatShortDate,
  parseIsoDate,
  toIsoDate,
  upcomingIsoDates,
} from '../date';

describe('date utils', () => {
  it('round-trips a local date through its ISO form', () => {
    const date = new Date(2026, 11, 22);
    expect(toIsoDate(date)).toBe('2026-12-22');
    expect(parseIsoDate('2026-12-22').getTime()).toBe(date.getTime());
  });

  it('lists upcoming days across a month end', () => {
    expect(upcomingIsoDates(3, new Date(2026, 11, 30, 18))).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
    ]);
  });

  it('counts days from today', () => {
    const now = new Date(2026, 11, 22, 23, 30);
    expect(daysFromToday('2026-12-22', now)).toBe(0);
    expect(daysFromToday('2026-12-21', now)).toBe(-1);
    expect(daysFromToday('2027-01-01', now)).toBe(10);
  });

  it('formats a short date', () => {
    expect(formatShortDate('2026-12-22', 'en-GB')).toBe('Tue 22 Dec');
  });
});
