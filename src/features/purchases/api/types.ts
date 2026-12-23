import type { MaterialUnit } from '@/features/materials';

import type { PurchaseCategory } from '../constants/purchases';

/** A shop near the customer that sells building material. */
export interface Supplier {
  id: string;
  name: string;
  /** E.164 phone number; sample data uses dummies that reach nobody. */
  phone: string;
  rating: number;
  distanceKm: number;
  verified: boolean;
  categories: readonly PurchaseCategory[];
}

export interface DeliverTo {
  /** Set when the request was made from one of the customer's sites. */
  siteId: string | null;
  siteName: string | null;
  /** Where to deliver, as the customer typed it. */
  label: string;
}

/** What the customer asked several shops to quote for (design screen 20). */
export interface MaterialRequest {
  id: string;
  category: PurchaseCategory;
  item: string;
  quantity: number;
  unit: MaterialUnit;
  deliverBy: string;
  deliverTo: DeliverTo;
  askedSupplierIds: string[];
  /** ISO date-time the request was sent. */
  createdAt: string;
  /** The quote the customer accepted, which places the order. */
  orderedQuoteId: string | null;
}

/** One shop's price for a request (design screen 21). */
export interface SupplierQuote {
  id: string;
  requestId: string;
  supplierId: string;
  supplierName: string;
  supplierPhone: string;
  rating: number;
  distanceKm: number;
  verified: boolean;
  /** Brand and grade the shop offers, when it named one. */
  brand: string | null;
  unitPrice: number;
  /** Price for the whole quantity, delivery included. */
  total: number;
  /** Extra charged for unloading at the site; 0 means free. */
  unloadingCharge: number;
  deliveryDate: string;
}

export interface RequestWithQuotes {
  request: MaterialRequest;
  /** Cheapest first. */
  quotes: SupplierQuote[];
}
