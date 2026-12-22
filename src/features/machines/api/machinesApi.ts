import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { MachineListingValues } from '../schemas/machineListingSchema';

const MACHINE_LISTINGS_TABLE = 'machine_listings';
const DEMO_DELAY_MS = 300;

/** Saves the first machine a machine owner lists after picking the role. */
export async function saveMachineListing(
  ownerId: string,
  phone: string,
  listing: MachineListingValues,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return;
  }
  const { error } = await supabase.from(MACHINE_LISTINGS_TABLE).insert({
    owner_id: ownerId,
    phone,
    machine_type: listing.machineType,
    model: listing.model,
    year: listing.year,
    number_plate: listing.numberPlate,
    rate_per_hour: listing.ratePerHour,
    rate_per_day: listing.ratePerDay,
    rate_per_trip: listing.ratePerTrip,
    operator_included: listing.operatorIncluded,
    operator_name: listing.operatorIncluded ? listing.operatorName : null,
    service_radius_km: listing.serviceRadiusKm,
    address: listing.address,
    city: listing.city,
    pincode: listing.pincode,
    district: listing.district,
    state: listing.state,
  });
  if (error) {
    throw new Error(error.message);
  }
}

/** True when this owner has listed at least one machine. */
export async function hasMachineListing(ownerId: string): Promise<boolean> {
  if (!supabase) {
    return false;
  }
  const { count, error } = await supabase
    .from(MACHINE_LISTINGS_TABLE)
    .select('id', { count: 'exact', head: true })
    .eq('owner_id', ownerId);
  return !error && (count ?? 0) > 0;
}
