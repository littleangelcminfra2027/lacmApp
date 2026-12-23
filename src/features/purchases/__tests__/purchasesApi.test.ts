import { addDays, toIsoDate } from '@/utils/date';

import {
  acceptQuote,
  fetchRequestWithQuotes,
  fetchSuppliers,
  requestQuotes,
  resetDemoPurchases,
} from '../api/purchasesApi';

describe('purchases demo API', () => {
  beforeEach(resetDemoPurchases);

  const deliverBy = addDays(toIsoDate(new Date()), 5);
  const values = {
    category: 'cement' as const,
    item: 'OPC 53 grade cement',
    quantity: 120,
    unit: 'bags' as const,
    deliverBy,
    deliverTo: 'Kumawat Villa, Jagatpura',
  };

  it('finds shops within 10 km that sell the material, nearest first', async () => {
    const shops = await fetchSuppliers('sand');
    expect(shops.map(shop => shop.id)).toEqual(['sp-1', 'sp-3']);
  });

  it('asks every nearby shop and gets three quotes back, cheapest first', async () => {
    const request = await requestQuotes(values, { id: 'site-1', name: 'Kumawat Villa' });
    expect(request.askedSupplierIds).toHaveLength(5);

    const { quotes } = await fetchRequestWithQuotes(request.id);
    expect(quotes.map(quote => quote.total)).toEqual([46200, 47040, 47760]);
    expect(quotes.every(quote => quote.deliveryDate <= deliverBy)).toBe(true);
  });

  it('places one order per request', async () => {
    const request = await requestQuotes(values, null);
    const { quotes } = await fetchRequestWithQuotes(request.id);
    const [first, second] = quotes;

    const ordered = await acceptQuote(request.id, first!.id);
    expect(ordered.orderedQuoteId).toBe(first!.id);
    await expect(acceptQuote(request.id, second!.id)).rejects.toThrow();
  });
});
