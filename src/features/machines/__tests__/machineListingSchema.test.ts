import {
  EMPTY_MACHINE_LISTING,
  machineListingSchema,
} from '../schemas/machineListingSchema';

const validListing = {
  ...EMPTY_MACHINE_LISTING,
  machineType: 'jcb' as const,
  model: 'JCB 3DX Super',
  year: '2021',
  numberPlate: 'rj 14 gb 4521',
  ratePerHour: '1100',
  ratePerDay: '8500',
  operatorName: 'Sohan Lal',
  address: 'Near Sanganer bus stand',
  city: 'Jaipur',
  pincode: '302029',
  district: 'Jaipur',
  state: 'Rajasthan',
};

describe('machineListingSchema', () => {
  it('accepts a complete listing and normalises its fields', () => {
    const result = machineListingSchema.parse(validListing);
    expect(result.year).toBe(2021);
    expect(result.numberPlate).toBe('RJ 14 GB 4521');
    expect(result.ratePerHour).toBe(1100);
    expect(result.ratePerTrip).toBeNull();
  });

  it('keeps a per-trip rate when one is given', () => {
    const result = machineListingSchema.parse({ ...validListing, ratePerTrip: '2500' });
    expect(result.ratePerTrip).toBe(2500);
  });

  it.each([
    ['year', '1975', 'machineSignup.errors.year'],
    ['year', String(new Date().getFullYear() + 1), 'machineSignup.errors.year'],
    ['numberPlate', 'JAIPUR', 'machineSignup.errors.plate'],
    ['ratePerHour', '50', 'machineSignup.errors.rate'],
    ['ratePerDay', 'abc', 'machineSignup.errors.rate'],
    ['pincode', '30202', 'forms.errors.pincode'],
  ])('rejects a bad %s with an i18n key', (field, value, message) => {
    const result = machineListingSchema.safeParse({ ...validListing, [field]: value });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });

  it('asks for the operator name only when an operator is included', () => {
    const withOperator = machineListingSchema.safeParse({
      ...validListing,
      operatorName: '',
    });
    expect(withOperator.error?.issues[0]?.path).toEqual(['operatorName']);

    const withoutOperator = machineListingSchema.safeParse({
      ...validListing,
      operatorIncluded: false,
      operatorName: '',
    });
    expect(withoutOperator.success).toBe(true);
  });
});
