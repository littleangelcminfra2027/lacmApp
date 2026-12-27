import type { MachineType } from '@/features/machines';

import type { BookingStatus, RateUnit, SpecKey } from '../constants/rentals';

export interface MachineReview {
  id: string;
  authorName: string;
  area: string;
  rating: number;
  text: string;
}

/** A machine listed for hire, as a customer sees it (design screen 18). */
export interface RentalMachine {
  id: string;
  title: string;
  machineType: MachineType;
  model: string;
  year: number;
  numberPlate: string;
  area: string;
  distanceKm: number;
  serviceRadiusKm: number;
  rates: Record<RateUnit, number | null>;
  /** Flat charge to bring the machine to the site. */
  transportCharge: number;
  specs: { key: SpecKey; value: string }[];
  /** The owner's user id, for chat. Sample machines use sample ids. */
  ownerId: string;
  ownerName: string;
  /** E.164 phone number; sample data uses dummies that reach nobody. */
  ownerPhone: string;
  ownerSinceYear: number;
  ownerBookings: number;
  operator: { name: string; yearsOnMachine: number } | null;
  rating: number;
  reviewCount: number;
  verified: boolean;
  availableToday: boolean;
  pastWork: string[];
  reviews: MachineReview[];
}

/** Where a machine is needed. Bookings made from a site carry its id. */
export interface BookingSite {
  id: string | null;
  label: string;
}

export interface MachineBooking {
  id: string;
  machineId: string;
  machineTitle: string;
  machineType: string;
  /** The owner's user id, for chat. */
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  site: BookingSite;
  /** ISO date. */
  date: string;
  startHour: number;
  rateUnit: RateUnit;
  quantity: number;
  operatorIncluded: boolean;
  estimate: number;
  status: BookingStatus;
}
