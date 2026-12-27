import type { MachineBooking } from '../api/types';

/** Still to come: not finished, not cancelled and not before `today` (ISO date). */
export function isUpcoming(booking: MachineBooking, today: string): boolean {
  return (
    booking.date >= today &&
    (booking.status === 'requested' || booking.status === 'confirmed')
  );
}
