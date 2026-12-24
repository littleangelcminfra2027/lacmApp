import type { SupplierQuote } from '../api/types';
import { quoteHighlights } from '../utils/compareQuotes';

function quote(id: string, total: number, deliveryDate: string): SupplierQuote {
  return {
    id,
    requestId: 'mr-1',
    supplierId: `sp-${id}`,
    supplierName: id,
    supplierPhone: '+910000000500',
    rating: 4.5,
    distanceKm: 2,
    verified: true,
    brand: null,
    unitPrice: total / 100,
    total,
    unloadingCharge: 0,
    deliveryDate,
  };
}

describe('quoteHighlights', () => {
  it('marks the cheapest, and a sooner delivery from another shop', () => {
    expect(
      quoteHighlights([
        quote('a', 46200, '2026-12-18'),
        quote('b', 47040, '2026-12-17'),
        quote('c', 47760, '2026-12-19'),
      ]),
    ).toEqual({ bestPriceId: 'a', fastestId: 'b' });
  });

  it("doesn't mark fastest when the cheapest is also first", () => {
    expect(
      quoteHighlights([quote('a', 46200, '2026-12-17'), quote('b', 47040, '2026-12-17')]),
    ).toEqual({ bestPriceId: 'a', fastestId: null });
  });

  it('has nothing to mark without quotes', () => {
    expect(quoteHighlights([])).toEqual({ bestPriceId: null, fastestId: null });
  });
});
