import {
  EMPTY_REQUIREMENT,
  postRequirementSchema,
} from '../schemas/postRequirementSchema';

const valid = {
  ...EMPTY_REQUIREMENT,
  projectId: 'pr-1',
  siteLocation: 'Pokaran Road, Jaisalmer',
  quantities: { ...EMPTY_REQUIREMENT.quantities, labour: 120, dumpers: 10 },
  startsOn: '2027-01-05',
  rateMin: '650',
  rateMax: '750',
};

const firstMessage = (input: typeof valid) =>
  postRequirementSchema.safeParse(input).error?.issues[0]?.message;

describe('postRequirementSchema', () => {
  it('turns the day rate into numbers', () => {
    expect(postRequirementSchema.parse(valid).dayRate).toEqual({ min: 650, max: 750 });
  });

  it('needs at least one line', () => {
    expect(firstMessage({ ...valid, quantities: EMPTY_REQUIREMENT.quantities })).toBe(
      'postRequirement.errors.quantities',
    );
  });

  it('needs a day rate only when labour is asked for', () => {
    expect(firstMessage({ ...valid, rateMin: '' })).toBe('postRequirement.errors.rate');

    const vehiclesOnly = postRequirementSchema.parse({
      ...valid,
      quantities: { ...EMPTY_REQUIREMENT.quantities, dumpers: 10 },
      rateMin: '',
      rateMax: '',
    });
    expect(vehiclesOnly.dayRate).toBeNull();
  });

  it('rejects a top rate below the lowest', () => {
    expect(firstMessage({ ...valid, rateMax: '600' })).toBe(
      'postRequirement.errors.rateOrder',
    );
  });
});
