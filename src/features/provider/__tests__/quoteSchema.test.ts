import { emptyQuote, lineItemsTotal, quoteSchema } from '../schemas/quoteSchema';

describe('quote schema', () => {
  const today = new Date(2026, 11, 22);

  it('starts tomorrow and finishes by the day the customer asked for', () => {
    const quote = emptyQuote('2026-12-28', today);
    expect(quote.startDate).toBe('2026-12-23');
    expect(quote.finishBy).toBe('2026-12-28');
    expect(quote.lineItems).toHaveLength(1);
    expect(emptyQuote('2026-12-20', today).finishBy).toBe('2026-12-23');
  });

  it('turns amounts into numbers', () => {
    const result = quoteSchema.parse({
      ...emptyQuote('2026-12-28', today),
      lineItems: [
        { title: 'Tile laying labour', detail: '220 sq ft × ₹28', amount: '6160' },
        { title: 'Skirting', detail: '', amount: '1200' },
      ],
    });
    expect(result.lineItems.map(item => item.amount)).toEqual([6160, 1200]);
  });

  it('rejects a blank line and a finish day before the start', () => {
    const result = quoteSchema.safeParse({
      ...emptyQuote('2026-12-28', today),
      finishBy: '2026-12-22',
    });
    expect(result.success).toBe(false);
    const messages = result.error?.issues.map(issue => issue.message) ?? [];
    expect(messages).toEqual(
      expect.arrayContaining(['provider.errors.itemTitle', 'provider.errors.amount']),
    );
  });

  it('flags a finish day before the start on its own field', () => {
    const result = quoteSchema.safeParse({
      ...emptyQuote('2026-12-28', today),
      lineItems: [{ title: 'Grouting', detail: '', amount: '1500' }],
      finishBy: '2026-12-22',
    });
    expect(result.error?.issues).toEqual([
      expect.objectContaining({
        message: 'provider.errors.finishBy',
        path: ['finishBy'],
      }),
    ]);
  });

  it('totals what has been typed so far', () => {
    expect(
      lineItemsTotal([
        { title: 'A', detail: '', amount: '6160' },
        { title: 'B', detail: '', amount: '' },
        { title: 'C', detail: '', amount: '1500' },
      ]),
    ).toBe(7660);
  });
});
