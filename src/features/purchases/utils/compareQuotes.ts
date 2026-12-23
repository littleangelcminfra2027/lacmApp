import type { SupplierQuote } from '../api/types';

export interface QuoteHighlights {
  bestPriceId: string | null;
  /** Set only when another shop delivers sooner than the cheapest one. */
  fastestId: string | null;
}

/** Which quote is cheapest, and which arrives first if that's a different shop. */
export function quoteHighlights(quotes: readonly SupplierQuote[]): QuoteHighlights {
  const cheapest = quotes.reduce<SupplierQuote | null>(
    (best, quote) => (best === null || quote.total < best.total ? quote : best),
    null,
  );
  const fastest = quotes.reduce<SupplierQuote | null>(
    (first, quote) =>
      first === null || quote.deliveryDate < first.deliveryDate ? quote : first,
    null,
  );
  return {
    bestPriceId: cheapest?.id ?? null,
    fastestId:
      fastest && cheapest && fastest.deliveryDate < cheapest.deliveryDate
        ? fastest.id
        : null,
  };
}
