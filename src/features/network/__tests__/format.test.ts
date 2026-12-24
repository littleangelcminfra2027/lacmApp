import { formatCrore } from '../utils/format';

describe('formatCrore', () => {
  it('uses Indian digit grouping', () => {
    expect(formatCrore(1450)).toBe('₹1,450 Cr');
    expect(formatCrore(310)).toBe('₹310 Cr');
    expect(formatCrore(6.5)).toBe('₹6.5 Cr');
  });
});
