import { timeAgo } from '../timeAgo';

describe('timeAgo', () => {
  const now = new Date(2026, 11, 22, 14, 30);
  const at = (day: number, hour: number, minute = 0) =>
    new Date(2026, 11, day, hour, minute).toISOString();

  it('counts minutes in the first hour', () => {
    expect(timeAgo(at(22, 14, 30), now)).toEqual({ unit: 'justNow' });
    expect(timeAgo(at(22, 14, 20), now)).toEqual({ unit: 'minutes', count: 10 });
  });

  it('counts hours for the rest of today', () => {
    expect(timeAgo(at(22, 13, 0), now)).toEqual({ unit: 'hours', count: 1 });
    expect(timeAgo(at(22, 0, 5), now)).toEqual({ unit: 'hours', count: 14 });
  });

  it('says yesterday, then days', () => {
    expect(timeAgo(at(21, 23, 0), now)).toEqual({ unit: 'yesterday' });
    expect(timeAgo(at(19, 9, 0), now)).toEqual({ unit: 'days', count: 3 });
  });
});
