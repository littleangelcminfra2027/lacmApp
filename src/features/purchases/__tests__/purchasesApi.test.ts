import { addDays, toIsoDate } from '@/utils/date';

import {
  acceptQuote,
  fetchMyRequests,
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
    const request = await requestQuotes('user-a', values, {
      id: 'site-1',
      name: 'Kumawat Villa',
    });
    expect(request.askedSupplierIds).toHaveLength(5);

    const { quotes } = await fetchRequestWithQuotes('user-a', request.id);
    expect(quotes.map(quote => quote.total)).toEqual([46200, 47040, 47760]);
    expect(quotes.every(quote => quote.deliveryDate <= deliverBy)).toBe(true);
  });

  it('places one order per request', async () => {
    const request = await requestQuotes('user-a', values, null);
    const { quotes } = await fetchRequestWithQuotes('user-a', request.id);
    const [first, second] = quotes;

    const ordered = await acceptQuote('user-a', request.id, first!.id);
    expect(ordered.orderedQuoteId).toBe(first!.id);
    await expect(acceptQuote('user-a', request.id, second!.id)).rejects.toThrow();
  });

  it("lists what each customer asked for and ordered, but not anyone else's", async () => {
    const request = await requestQuotes('user-a', values, null);
    const { quotes } = await fetchRequestWithQuotes('user-a', request.id);
    await acceptQuote('user-a', request.id, quotes[0]!.id);

    expect(await fetchMyRequests('user-a')).toMatchObject([
      { request: { id: request.id, orderedQuoteId: quotes[0]!.id } },
    ]);
    expect(await fetchMyRequests('user-b')).toEqual([]);
    await expect(fetchRequestWithQuotes('user-b', request.id)).rejects.toThrow();
  });

  it('keeps requests on the phone, so they survive a restart', async () => {
    const request = await requestQuotes('user-a', values, null);

    // Fresh copies of the modules hold nothing in memory, like a new launch.
    // Only the phone's storage is the same.
    const phoneStorage =
      jest.requireActual<typeof import('@/services/storage')>('@/services/storage');
    await jest.isolateModulesAsync(async () => {
      jest.doMock('@/services/storage', () => phoneStorage);
      const restarted =
        jest.requireActual<typeof import('../api/purchasesApi')>('../api/purchasesApi');
      expect(await restarted.fetchMyRequests('user-a')).toMatchObject([
        { request: { id: request.id } },
      ]);
    });
    jest.dontMock('@/services/storage');
  });
});
