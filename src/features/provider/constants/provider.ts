/** The kinds of request a worker, machine owner or supplier receives. */
export const REQUEST_KINDS = ['job', 'hire', 'booking', 'quote'] as const;
export type RequestKind = (typeof REQUEST_KINDS)[number];

/** Filter chips on the requests inbox (design screen 32). */
export const REQUEST_FILTERS = ['all', 'jobs', 'bookings', 'quotes'] as const;
export type RequestFilter = (typeof REQUEST_FILTERS)[number];

export const KINDS_IN_FILTER: Record<RequestFilter, readonly RequestKind[]> = {
  all: REQUEST_KINDS,
  jobs: ['job', 'hire'],
  bookings: ['booking'],
  quotes: ['quote'],
};

/** "new" waits for the provider; the rest are their answer. */
export const REQUEST_STATUSES = ['new', 'accepted', 'declined', 'quoted'] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const DURATION_UNITS = ['hour', 'day', 'trip'] as const;
export type DurationUnit = (typeof DURATION_UNITS)[number];

/** How long the customer can accept a quote when "valid for 7 days" is on. */
export const QUOTE_VALID_DAYS = 7;
export const MAX_LINE_ITEMS = 12;
export const MAX_LINE_AMOUNT = 1_000_000;

/** How many paid jobs "Recently paid" shows on the earnings screen. */
export const RECENTLY_PAID_COUNT = 5;
