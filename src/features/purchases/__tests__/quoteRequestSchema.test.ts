import { addDays, toIsoDate } from '@/utils/date';

import { emptyQuoteRequest, quoteRequestSchema } from '../schemas/quoteRequestSchema';

describe('quote request schema', () => {
  const filled = {
    ...emptyQuoteRequest('cement', 'Kumawat Villa, Jagatpura'),
    item: 'OPC 53 grade cement',
    quantity: '120',
  };

  it('starts on the usual unit and delivery three days out', () => {
    const today = new Date(2026, 11, 22);
    expect(emptyQuoteRequest('sand', '', today)).toMatchObject({
      unit: 'brass',
      deliverBy: '2026-12-25',
    });
  });

  it('accepts a full request and turns the quantity into a number', () => {
    expect(quoteRequestSchema.parse(filled).quantity).toBe(120);
  });

  it('rejects a unit the material is not sold in', () => {
    const result = quoteRequestSchema.safeParse({ ...filled, unit: 'brass' });
    expect(result.error?.issues[0]).toMatchObject({
      message: 'purchases.errors.unit',
      path: ['unit'],
    });
  });

  it('wants delivery from tomorrow onwards', () => {
    const today = toIsoDate(new Date());
    expect(quoteRequestSchema.safeParse({ ...filled, deliverBy: today }).success).toBe(
      false,
    );
    expect(
      quoteRequestSchema.safeParse({ ...filled, deliverBy: addDays(today, 1) }).success,
    ).toBe(true);
  });
});
