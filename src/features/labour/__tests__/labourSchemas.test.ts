import { toIsoDate } from '@/utils/date';

import { addAdvanceSchema, emptyAdvance } from '../schemas/addAdvanceSchema';
import { addSiteWorkerSchema, EMPTY_SITE_WORKER } from '../schemas/addSiteWorkerSchema';

describe('addSiteWorkerSchema', () => {
  const valid = { ...EMPTY_SITE_WORKER, name: 'Gopal Meena', dailyRate: '750' };

  it('accepts a worker with no phone number', () => {
    expect(addSiteWorkerSchema.parse(valid)).toMatchObject({
      dailyRate: 750,
      phone: null,
    });
  });

  it('stores a typed mobile number in international form', () => {
    const result = addSiteWorkerSchema.parse({ ...valid, phone: '98290 41234' });
    expect(result.phone).toBe('+919829041234');
  });

  it.each([
    ['name', 'G', 'labour.errors.name'],
    ['dailyRate', '50', 'labour.errors.rate'],
    ['phone', '12345', 'auth.errors.invalidPhone'],
  ])('rejects a bad %s with an i18n key', (field, value, message) => {
    const result = addSiteWorkerSchema.safeParse({ ...valid, [field]: value });
    expect(result.error?.issues[0]?.message).toBe(message);
  });
});

describe('addAdvanceSchema', () => {
  const valid = {
    ...emptyAdvance('sw-1'),
    amount: '2000',
    note: '  For a family function ',
  };

  it('accepts an advance paid today', () => {
    expect(addAdvanceSchema.parse(valid)).toMatchObject({
      amount: 2000,
      note: 'For a family function',
    });
  });

  it.each([
    ['workerId', '', 'labour.errors.worker'],
    ['amount', '10', 'labour.errors.advance'],
    [
      'date',
      toIsoDate(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)),
      'labour.errors.date',
    ],
  ])('rejects a bad %s with an i18n key', (field, value, message) => {
    const result = addAdvanceSchema.safeParse({ ...valid, [field]: value });
    expect(result.error?.issues[0]?.message).toBe(message);
  });
});
