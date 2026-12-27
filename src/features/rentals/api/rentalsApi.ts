import { supabase } from '@/services/supabase/client';
import { createUserStorage } from '@/services/userStorage';
import { delay } from '@/utils/delay';

import type { BookingValues } from '../schemas/bookingSchema';
import { bookingEstimate } from '../utils/estimate';
import { createSampleBookings } from './sampleBookings';
import { SAMPLE_MACHINES } from './sampleMachines';
import type { BookingSite, MachineBooking, RentalMachine } from './types';

/**
 * Machines for hire and the bookings a customer makes. Machine listings come
 * from sample data in both modes until the public listings query is built,
 * like worker search. Bookings are saved to Supabase in live mode and on the
 * phone in demo mode.
 */

const BOOKINGS_TABLE = 'machine_bookings';
const DEMO_DELAY_MS = 250;

/** Demo bookings each user made, shown next to the samples. */
const demoBookings = createUserStorage<MachineBooking[]>('lacm.demoBookings');

/** Puts the demo bookings back to the samples. Used by tests. */
export async function resetDemoBookings(): Promise<void> {
  await demoBookings.clear();
}

export async function fetchMachines(): Promise<RentalMachine[]> {
  await delay(DEMO_DELAY_MS);
  return [...SAMPLE_MACHINES].sort((a, b) => a.distanceKm - b.distanceKm);
}

export async function fetchMachine(machineId: string): Promise<RentalMachine> {
  await delay(DEMO_DELAY_MS);
  const machine = SAMPLE_MACHINES.find(item => item.id === machineId);
  if (!machine) {
    throw new Error(`Machine ${machineId} not found`);
  }
  return machine;
}

interface BookingRow {
  id: string;
  machine_id: string;
  machine_title: string;
  machine_type: string;
  owner_id: string;
  owner_name: string;
  owner_phone: string;
  site_id: string | null;
  site_label: string;
  date: string;
  start_hour: number;
  rate_unit: MachineBooking['rateUnit'];
  quantity: number;
  operator_included: boolean;
  estimate: number;
  status: MachineBooking['status'];
}

const BOOKING_COLUMNS =
  'id, machine_id, machine_title, machine_type, owner_id, owner_name, owner_phone, site_id, site_label, date, start_hour, rate_unit, quantity, operator_included, estimate, status';

function fromRow(row: BookingRow): MachineBooking {
  return {
    id: row.id,
    machineId: row.machine_id,
    machineTitle: row.machine_title,
    machineType: row.machine_type,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    ownerPhone: row.owner_phone,
    site: { id: row.site_id, label: row.site_label },
    date: row.date,
    startHour: row.start_hour,
    rateUnit: row.rate_unit,
    quantity: row.quantity,
    operatorIncluded: row.operator_included,
    estimate: row.estimate,
    status: row.status,
  };
}

/** The signed-in customer's bookings, soonest first. */
export async function fetchMyBookings(customerId: string): Promise<MachineBooking[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    const booked = (await demoBookings.load(customerId)) ?? [];
    return [...createSampleBookings(), ...booked].sort((a, b) =>
      a.date.localeCompare(b.date),
    );
  }
  const { data, error } = await supabase
    .from(BOOKINGS_TABLE)
    .select(BOOKING_COLUMNS)
    .eq('customer_id', customerId)
    .order('date')
    .returns<BookingRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(fromRow);
}

/** Sends a booking request; the owner confirms it from their side later. */
export async function requestBooking(
  customerId: string,
  machine: RentalMachine,
  siteId: string | null,
  values: BookingValues,
): Promise<MachineBooking> {
  const estimate = bookingEstimate(machine, values.rateUnit, values.quantity);
  if (!estimate) {
    throw new Error(`${machine.id} is not offered per ${values.rateUnit}`);
  }
  const site: BookingSite = { id: siteId, label: values.siteLabel };
  const booking: Omit<MachineBooking, 'id'> = {
    machineId: machine.id,
    machineTitle: machine.model,
    machineType: machine.machineType,
    ownerId: machine.ownerId,
    ownerName: machine.ownerName,
    ownerPhone: machine.ownerPhone,
    site,
    date: values.date,
    startHour: values.startHour,
    rateUnit: values.rateUnit,
    quantity: values.quantity,
    operatorIncluded: machine.operator !== null && values.operatorIncluded,
    estimate: estimate.total,
    status: 'requested',
  };

  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    const saved = { ...booking, id: `bk-${Date.now()}` };
    const booked = (await demoBookings.load(customerId)) ?? [];
    await demoBookings.save(customerId, [...booked, saved]);
    return saved;
  }
  const { data, error } = await supabase
    .from(BOOKINGS_TABLE)
    .insert({
      customer_id: customerId,
      machine_id: booking.machineId,
      machine_title: booking.machineTitle,
      machine_type: booking.machineType,
      owner_id: booking.ownerId,
      owner_name: booking.ownerName,
      owner_phone: booking.ownerPhone,
      site_id: site.id,
      site_label: site.label,
      date: booking.date,
      start_hour: booking.startHour,
      rate_unit: booking.rateUnit,
      quantity: booking.quantity,
      operator_included: booking.operatorIncluded,
      estimate: booking.estimate,
    })
    .select(BOOKING_COLUMNS)
    .single<BookingRow>();
  if (error) {
    throw new Error(error.message);
  }
  return fromRow(data);
}
