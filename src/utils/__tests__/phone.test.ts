import {
  formatIndianMobile,
  isValidIndianMobile,
  normalizeIndianMobile,
  toDisplayPhone,
  toE164,
} from '../phone';

describe('phone utils', () => {
  it('normalizes numbers with a country code, a leading zero or spaces', () => {
    expect(normalizeIndianMobile('+91 98290 41234')).toBe('9829041234');
    expect(normalizeIndianMobile('09829041234')).toBe('9829041234');
    expect(normalizeIndianMobile('98290-41234')).toBe('9829041234');
  });

  it('accepts only 10-digit numbers starting with 6 to 9', () => {
    expect(isValidIndianMobile('9829041234')).toBe(true);
    expect(isValidIndianMobile('6000000000')).toBe(true);
    expect(isValidIndianMobile('5829041234')).toBe(false);
    expect(isValidIndianMobile('982904123')).toBe(false);
  });

  it('formats for display and for Supabase', () => {
    expect(formatIndianMobile('9829041234')).toBe('98290 41234');
    expect(formatIndianMobile('982')).toBe('982');
    expect(toDisplayPhone('9829041234')).toBe('+91 98290 41234');
    expect(toE164('98290 41234')).toBe('+919829041234');
  });
});
