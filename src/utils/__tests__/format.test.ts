import {
  formatDistanceKm,
  formatHour,
  formatRupeesCompact,
  formatWeekday,
  initials,
} from '../format';

describe('format utils', () => {
  it('builds initials from the first two words', () => {
    expect(initials('Ramesh Kumawat')).toBe('RK');
    expect(initials('Shree Balaji Building Material')).toBe('SB');
    expect(initials('suresh')).toBe('S');
  });

  it('formats distances with one decimal', () => {
    expect(formatDistanceKm(2.14)).toBe('2.1 km');
  });

  it('formats an hour of the day in the given language', () => {
    expect(formatHour(9, 'en-IN')).toMatch(/^9\sam$/i);
    expect(formatHour(20, 'en-IN')).toMatch(/^8\spm$/i);
  });

  it('names a Date#getDay() value as a short weekday', () => {
    expect(formatWeekday(0, 'en')).toBe('Sun');
    expect(formatWeekday(1, 'en')).toBe('Mon');
  });

  it('shortens big amounts to lakh and crore', () => {
    expect(formatRupeesCompact(45000)).toBe('₹45,000');
    expect(formatRupeesCompact(2460000)).toBe('₹24.6 L');
    expect(formatRupeesCompact(4200000)).toBe('₹42 L');
    expect(formatRupeesCompact(12000000)).toBe('₹1.2 Cr');
  });
});
