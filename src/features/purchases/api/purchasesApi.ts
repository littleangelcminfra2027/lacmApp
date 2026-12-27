import { createUserStorage } from '@/services/userStorage';
import { addDays, toIsoDate } from '@/utils/date';
import { delay } from '@/utils/delay';

import { SUPPLIER_RADIUS_KM, type PurchaseCategory } from '../constants/purchases';
import type { QuoteRequestValues } from '../schemas/quoteRequestSchema';
import {
  SAMPLE_BRANDS,
  SAMPLE_OFFERS,
  SAMPLE_PRICES,
  SAMPLE_SUPPLIERS,
} from './sampleSuppliers';
import type {
  MaterialRequest,
  RequestWithQuotes,
  Supplier,
  SupplierQuote,
} from './types';

/**
 * Material quote requests and the quotes shops send back. Runs on sample shops
 * in both modes for now: suppliers answer from their requests inbox, which is
 * also sample data until its live rules are settled (QUESTIONS.md). Until then
 * each customer's requests and orders are kept on the phone.
 */

const DEMO_DELAY_MS = 250;

/** Each customer's requests with the quotes that came back, oldest first. */
const savedRequests = createUserStorage<RequestWithQuotes[]>('lacm.materialRequests');

/** Clears every saved request and quote. Used by tests. */
export async function resetDemoPurchases(): Promise<void> {
  await savedRequests.clear();
}

/** Shops within reach that sell this category, nearest first. */
export async function fetchSuppliers(category: PurchaseCategory): Promise<Supplier[]> {
  await delay(DEMO_DELAY_MS);
  return SAMPLE_SUPPLIERS.filter(
    supplier =>
      supplier.categories.includes(category) && supplier.distanceKm <= SUPPLIER_RADIUS_KM,
  ).sort((a, b) => a.distanceKm - b.distanceKm);
}

/** The demo's answer: the three nearest shops send a price straight away. */
function sampleQuotes(
  request: MaterialRequest,
  suppliers: readonly Supplier[],
  today: string,
): SupplierQuote[] {
  const basePrice = SAMPLE_PRICES[request.category][request.unit];
  if (basePrice === undefined) {
    return [];
  }
  const brands = SAMPLE_BRANDS[request.category] ?? [];
  const tomorrow = addDays(today, 1);
  return SAMPLE_OFFERS.flatMap((offer, index) => {
    const supplier = suppliers[index];
    if (!supplier) {
      return [];
    }
    const unitPrice = Math.round(basePrice * offer.priceFactor);
    const delivery = addDays(request.deliverBy, -offer.daysBeforeDeadline);
    return [
      {
        id: `${request.id}-q${index + 1}`,
        requestId: request.id,
        supplierId: supplier.id,
        supplierName: supplier.name,
        supplierPhone: supplier.phone,
        rating: supplier.rating,
        distanceKm: supplier.distanceKm,
        verified: supplier.verified,
        brand: brands[index] ?? null,
        unitPrice,
        total: Math.round(unitPrice * request.quantity),
        unloadingCharge: offer.unloadingCharge,
        deliveryDate: delivery < tomorrow ? tomorrow : delivery,
      },
    ];
  });
}

/** Asks every nearby shop that sells the material for a price. */
export async function requestQuotes(
  customerId: string,
  values: QuoteRequestValues,
  site: { id: string; name: string } | null,
): Promise<MaterialRequest> {
  const suppliers = await fetchSuppliers(values.category);
  const now = new Date();
  const request: MaterialRequest = {
    id: `mr-${now.getTime()}`,
    category: values.category,
    item: values.item,
    quantity: values.quantity,
    unit: values.unit,
    deliverBy: values.deliverBy,
    deliverTo: {
      siteId: site?.id ?? null,
      siteName: site?.name ?? null,
      label: values.deliverTo,
    },
    askedSupplierIds: suppliers.map(supplier => supplier.id),
    createdAt: now.toISOString(),
    orderedQuoteId: null,
  };
  const quotes = sampleQuotes(request, suppliers, toIsoDate(now)).sort(
    (a, b) => a.total - b.total,
  );
  const earlier = (await savedRequests.load(customerId)) ?? [];
  await savedRequests.save(customerId, [...earlier, { request, quotes }]);
  return request;
}

/** Everything the customer asked shops to quote for, newest first. */
export async function fetchMyRequests(customerId: string): Promise<RequestWithQuotes[]> {
  await delay(DEMO_DELAY_MS);
  return [...((await savedRequests.load(customerId)) ?? [])].reverse();
}

export async function fetchRequestWithQuotes(
  customerId: string,
  requestId: string,
): Promise<RequestWithQuotes> {
  const requests = await fetchMyRequests(customerId);
  const found = requests.find(item => item.request.id === requestId);
  if (!found) {
    throw new Error(`Material request ${requestId} not found`);
  }
  return found;
}

/** Accepting a quote places the order with that shop. */
export async function acceptQuote(
  customerId: string,
  requestId: string,
  quoteId: string,
): Promise<MaterialRequest> {
  const { request, quotes } = await fetchRequestWithQuotes(customerId, requestId);
  if (!quotes.some(quote => quote.id === quoteId)) {
    throw new Error(`Quote ${quoteId} is not for request ${requestId}`);
  }
  if (request.orderedQuoteId !== null) {
    throw new Error(`Request ${requestId} already has an order`);
  }
  const ordered = { ...request, orderedQuoteId: quoteId };
  const requests = (await savedRequests.load(customerId)) ?? [];
  await savedRequests.save(
    customerId,
    requests.map(item =>
      item.request.id === requestId ? { ...item, request: ordered } : item,
    ),
  );
  return ordered;
}
