import {
  EMPTY_WORKER_PROFILE,
  workerProfileSchema,
} from '../schemas/workerProfileSchema';

const validProfile = {
  ...EMPTY_WORKER_PROFILE,
  fullName: '  Ramesh Kumawat ',
  skills: ['mason', 'tileMason'],
  experienceYears: 12,
  dailyRate: '900',
  address: 'Plot 14, Kumawat Colony',
  city: 'Jaipur',
  pincode: '302012',
  district: 'Jaipur',
  state: 'Rajasthan',
};

describe('workerProfileSchema', () => {
  it('accepts a complete profile and turns the rate into a number', () => {
    const result = workerProfileSchema.parse(validProfile);
    expect(result.fullName).toBe('Ramesh Kumawat');
    expect(result.dailyRate).toBe(900);
  });

  it.each([
    ['skills', [], 'workerSignup.errors.skills'],
    [
      'skills',
      ['mason', 'helper', 'carpenter', 'plumber', 'painter', 'welder'],
      'workerSignup.errors.skills',
    ],
    ['dailyRate', '50', 'workerSignup.errors.rate'],
    ['pincode', '02012', 'workerSignup.errors.pincode'],
    ['fullName', 'R', 'workerSignup.errors.name'],
  ])('rejects a bad %s with an i18n key', (field, value, message) => {
    const result = workerProfileSchema.safeParse({ ...validProfile, [field]: value });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });
});
