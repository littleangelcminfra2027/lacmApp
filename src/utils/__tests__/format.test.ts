import { formatDistanceKm, initials } from '../format';

describe('format utils', () => {
  it('builds initials from the first two words', () => {
    expect(initials('Ramesh Kumawat')).toBe('RK');
    expect(initials('Shree Balaji Building Material')).toBe('SB');
    expect(initials('suresh')).toBe('S');
  });

  it('formats distances with one decimal', () => {
    expect(formatDistanceKm(2.14)).toBe('2.1 km');
  });
});
