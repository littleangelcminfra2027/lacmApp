import type { DurationUnit, RequestStatus } from '../constants/provider';

interface RequestBase {
  id: string;
  title: string;
  /** The customer's user id, for chat. Sample data uses made-up ids. */
  customerId: string;
  customerName: string;
  /** Customer's rating out of 5, or null when they have none yet. */
  customerRating: number | null;
  /** E.164 phone number; sample data uses dummies that reach nobody. */
  customerPhone: string;
  area: string;
  distanceKm: number;
  /** ISO date-time the request came in. */
  receivedAt: string;
  status: RequestStatus;
}

/** A job posted nearby that matches the provider's work. */
export interface JobRequest extends RequestBase {
  kind: 'job';
  startDate: string;
  dailyRate: number;
}

/** A customer asking this provider by name for a few days' work. */
export interface HireRequest extends RequestBase {
  kind: 'hire';
  startDate: string;
  startHour: number;
  days: number;
}

/** A booking request for one of the owner's machines. */
export interface BookingRequest extends RequestBase {
  kind: 'booking';
  machineTitle: string;
  startDate: string;
  startHour: number;
  quantity: number;
  unit: DurationUnit;
  estimate: number;
}

/** A customer asking for a price before hiring. */
export interface QuoteRequest extends RequestBase {
  kind: 'quote';
  /** The day the customer wants the work finished by. */
  dueDate: string;
  /** Total of the quote the provider sent, once sent. */
  quotedTotal: number | null;
}

export type ProviderRequest = JobRequest | HireRequest | BookingRequest | QuoteRequest;

/** One finished piece of work and whether the customer has paid for it. */
export interface Earning {
  id: string;
  title: string;
  area: string;
  customerName: string;
  customerPhone: string;
  amount: number;
  /** Day the work was finished; counts towards that month's earnings. */
  workDate: string;
  /** Day the customer should pay by, while unpaid. */
  dueDate: string;
  paidOn: string | null;
  /** ISO date the provider last sent a payment reminder. */
  remindedOn: string | null;
}

export interface QuoteLineItem {
  title: string;
  detail: string;
  amount: number;
}

export interface SentQuote {
  requestId: string;
  lineItems: QuoteLineItem[];
  total: number;
  startDate: string;
  finishBy: string;
  note: string;
  /** Last day the customer can accept, or null when the quote has no expiry. */
  validUntil: string | null;
}
