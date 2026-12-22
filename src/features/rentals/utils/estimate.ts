import type { RateUnit } from '../constants/rentals';
import type { RentalMachine } from '../api/types';

export interface BookingEstimate {
  rate: number;
  hire: number;
  transport: number;
  total: number;
}

/**
 * Price before the job: hours, days or trips times the rate, plus the charge
 * to bring the machine. The owner bills what was actually used.
 */
export function bookingEstimate(
  machine: RentalMachine,
  rateUnit: RateUnit,
  quantity: number,
): BookingEstimate | null {
  const rate = machine.rates[rateUnit];
  if (rate === null) {
    return null;
  }
  const hire = rate * quantity;
  return {
    rate,
    hire,
    transport: machine.transportCharge,
    total: hire + machine.transportCharge,
  };
}

/** The cheapest way the machine is offered, for cards and lists. */
export function headlineRate(
  machine: RentalMachine,
): { unit: RateUnit; rate: number } | null {
  const order: RateUnit[] = ['hour', 'day', 'trip'];
  for (const unit of order) {
    const rate = machine.rates[unit];
    if (rate !== null) {
      return { unit, rate };
    }
  }
  return null;
}
