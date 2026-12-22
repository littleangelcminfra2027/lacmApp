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
 * also sample data until its live rules are settled (QUESTIONS.md).
 */

const DEMO_DELAY_MS = 250;

let demoRequests: MaterialRequest[] = [];
let demoQuotes: SupplierQuote[] = [];

/** Clears the demo requests and quotes. Used by tests. */
export function resetDemoPurchases(): void {
  demoRequests = [];
  demoQuotes = [];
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
  demoRequests = [...demoRequests, request];
  demoQuotes = [...demoQuotes, ...sampleQuotes(request, suppliers, toIsoDate(now))];
  return request;
}

function findRequest(requestId: string): MaterialRequest {
  const request = demoRequests.find(item => item.id === requestId);
  if (!request) {
    throw new Error(`Material request ${requestId} not found`);
  }
  return request;
}

export async function fetchRequestWithQuotes(
  requestId: string,
): Promise<RequestWithQuotes> {
  await delay(DEMO_DELAY_MS);
  return {
    request: findRequest(requestId),
    quotes: demoQuotes
      .filter(quote => quote.requestId === requestId)
      .sort((a, b) => a.total - b.total),
  };
}

/** Accepting a quote places the order with that shop. */
export async function acceptQuote(
  requestId: string,
  quoteId: string,
): Promise<MaterialRequest> {
  await delay(DEMO_DELAY_MS);
  const request = findRequest(requestId);
  if (!demoQuotes.some(quote => quote.id === quoteId && quote.requestId === requestId)) {
    throw new Error(`Quote ${quoteId} is not for request ${requestId}`);
  }
  if (request.orderedQuoteId !== null) {
    throw new Error(`Request ${requestId} already has an order`);
  }
  const ordered = { ...request, orderedQuoteId: quoteId };
  demoRequests = demoRequests.map(item => (item.id === requestId ? ordered : item));
  return ordered;
}
