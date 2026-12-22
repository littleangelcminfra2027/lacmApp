import { applicationSchema } from '../schemas/applicationSchema';
import { meetingSchema } from '../schemas/meetingSchema';
import { EMPTY_VENDOR, vendorSchema } from '../schemas/vendorSchema';

describe('applicationSchema', () => {
  const lines = [
    { needId: 'labour', kind: 'labour' as const, quantity: 5, rate: '700' },
    { needId: 'dumper', kind: 'vehicle' as const, quantity: 2, rate: '1,45,000' },
  ];

  it('keeps only what the chosen role can supply, with rates as numbers', () => {
    const result = applicationSchema.parse({
      role: 'machineOwner',
      lines,
      availableFrom: '2027-01-02',
    });
    expect(result.lines).toEqual([{ needId: 'dumper', quantity: 2, rate: 145000 }]);
  });

  it('asks for a rate on every line offered', () => {
    const result = applicationSchema.safeParse({
      role: 'manpower',
      lines: [{ ...lines[0], rate: '' }],
      availableFrom: '2027-01-02',
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('network.apply.errors.rate');
  });

  it('needs at least one thing offered for the role', () => {
    const result = applicationSchema.safeParse({
      role: 'contractor',
      lines,
      availableFrom: '2027-01-02',
    });
    expect(result.error?.issues[0]?.message).toBe('network.apply.errors.nothingOffered');
  });
});

describe('vendorSchema', () => {
  const filled = {
    ...EMPTY_VENDOR,
    businessName: 'Gurjar Earthmovers',
    baseLocation: 'Jaipur',
    workAreas: 'Rajasthan',
  };

  it('needs something supplied', () => {
    expect(vendorSchema.safeParse(filled).success).toBe(false);
  });

  it('needs a fleet when supplying machines', () => {
    const noFleet = vendorSchema.safeParse({ ...filled, supplies: ['machines'] });
    expect(noFleet.error?.issues[0]?.message).toBe('network.vendor.errors.fleet');

    const withFleet = vendorSchema.safeParse({
      ...filled,
      supplies: ['machines'],
      fleet: { ...filled.fleet, dumpers: 6 },
    });
    expect(withFleet.success).toBe(true);
  });
});

describe('meetingSchema', () => {
  it('needs a date and one of the offered hours', () => {
    const base = { topic: 'machines', mode: 'office', hour: 12, message: '' };
    expect(meetingSchema.safeParse({ ...base, date: '' }).success).toBe(false);
    expect(
      meetingSchema.safeParse({ ...base, date: '2027-01-05', hour: 9 }).success,
    ).toBe(false);
    expect(meetingSchema.safeParse({ ...base, date: '2027-01-05' }).success).toBe(true);
  });
});
