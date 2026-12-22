import { z } from 'zod';

import { daysFromToday, toIsoDate } from '@/utils/date';

import { BOOKING_WINDOW_DAYS, RATE_UNITS, START_HOURS } from '../constants/rentals';

/** Error messages are i18n keys so the screen can show them in any language. */
export const bookingSchema = z.object({
  rateUnit: z.enum(RATE_UNITS),
  date: z.string().refine(
    date => {
      const days = daysFromToday(date);
      return days >= 0 && days < BOOKING_WINDOW_DAYS;
    },
    { message: 'rentals.errors.date' },
  ),
  startHour: z.number().int().min(START_HOURS.min).max(START_HOURS.max),
  quantity: z.number().int().min(1),
  operatorIncluded: z.boolean(),
  siteLabel: z.string().trim().min(3, { message: 'rentals.errors.site' }).max(120),
});

export type BookingInput = z.input<typeof bookingSchema>;
export type BookingValues = z.output<typeof bookingSchema>;

export function emptyBooking(
  rateUnit: BookingInput['rateUnit'],
  siteLabel = '',
  today: Date = new Date(),
): BookingInput {
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  return {
    rateUnit,
    date: toIsoDate(tomorrow),
    startHour: 8,
    quantity: rateUnit === 'hour' ? 4 : 1,
    operatorIncluded: true,
    siteLabel,
  };
}
