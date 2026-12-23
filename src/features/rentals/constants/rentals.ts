export const RATE_UNITS = ['hour', 'day', 'trip'] as const;
export type RateUnit = (typeof RATE_UNITS)[number];

/** Most hours, days or trips one booking can ask for. */
export const MAX_BOOKING_QUANTITY: Record<RateUnit, number> = {
  hour: 12,
  day: 30,
  trip: 20,
};

/** Start times offered for a booking, as hours of the day. */
export const START_HOURS = { min: 6, max: 18 } as const;

/** How many days ahead a machine can be booked. */
export const BOOKING_WINDOW_DAYS = 14;

export const BOOKING_STATUSES = [
  'requested',
  'confirmed',
  'completed',
  'cancelled',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Machine facts with a translated label. */
export const SPEC_KEYS = ['bucket', 'diggingDepth', 'capacity', 'fuel'] as const;
export type SpecKey = (typeof SPEC_KEYS)[number];
