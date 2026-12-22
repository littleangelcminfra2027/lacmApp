import { addSiteSchema, EMPTY_SITE } from '../schemas/addSiteSchema';

const validSite = {
  ...EMPTY_SITE,
  name: 'Agarwal House',
  address: 'Plot 14, Pratap Nagar, Jaipur',
  startDate: '2027-01-05',
  budget: '1800000',
};

describe('addSiteSchema', () => {
  it('accepts a complete site and turns the budget into a number', () => {
    const result = addSiteSchema.parse(validSite);
    expect(result.budget).toBe(1800000);
    expect(result.floorsAboveGround).toBe(1);
  });

  it.each([
    ['name', 'A', 'sites.errors.name'],
    ['address', 'Jpr', 'sites.errors.address'],
    ['startDate', '', 'sites.errors.startDate'],
    ['budget', '5000', 'sites.errors.budget'],
    ['budget', '', 'sites.errors.budget'],
  ])('rejects a bad %s with an i18n key', (field, value, message) => {
    const result = addSiteSchema.safeParse({ ...validSite, [field]: value });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });
});
