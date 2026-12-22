import { toIsoDate } from '@/utils/date';

import { emptyPostJob, postJobSchema } from '../schemas/postJobSchema';

const validJob = {
  ...emptyPostJob(),
  description: 'Boundary wall, 120 ft long and 6 ft high, with brick and plaster.',
  siteLocation: 'Plot 42, Mansarovar, Jaipur',
  workersNeeded: 3,
  budget: '900',
};

function inDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

describe('postJobSchema', () => {
  it('accepts a complete job and turns the budget into a number', () => {
    const result = postJobSchema.parse(validJob);
    expect(result.budget).toBe(900);
    expect(result.siteLocation).toBe('Plot 42, Mansarovar, Jaipur');
  });

  it('checks the budget range for the chosen pay type', () => {
    const perDay = postJobSchema.safeParse({ ...validJob, budget: '45000' });
    expect(perDay.error?.issues[0]?.message).toBe('jobs.errors.budgetPerDay');

    const wholeJob = postJobSchema.safeParse({
      ...validJob,
      payType: 'wholeJob',
      budget: '45000',
    });
    expect(wholeJob.success).toBe(true);
  });

  it.each([
    ['description', 'Wall', 'jobs.errors.description'],
    ['siteLocation', '', 'jobs.errors.site'],
    ['startDate', inDays(-1), 'jobs.errors.date'],
    ['startDate', inDays(30), 'jobs.errors.date'],
    ['budget', '', 'jobs.errors.budget'],
  ])('rejects a bad %s with an i18n key', (field, value, message) => {
    const result = postJobSchema.safeParse({ ...validJob, [field]: value });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });
});
