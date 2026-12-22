import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { WorkerProfileValues } from '../schemas/workerProfileSchema';
import { SAMPLE_WORKERS } from './sampleWorkers';
import type { Worker, WorkerSearchFilters } from './types';

/**
 * Worker listings come from sample data for now, in both demo and live mode,
 * because the listings query isn't built yet. A worker's own profile is saved
 * to Supabase in live mode. Only this file changes when the backend grows.
 */

const SAMPLE_DELAY_MS = 300;
const WORKER_PROFILES_TABLE = 'worker_profiles';

function matchesQuery(worker: Worker, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  return (
    worker.name.toLowerCase().includes(needle) ||
    worker.skills.some(skill => skill.toLowerCase().includes(needle))
  );
}

export async function searchWorkers(filters: WorkerSearchFilters): Promise<Worker[]> {
  await delay(SAMPLE_DELAY_MS);
  return SAMPLE_WORKERS.filter(
    worker =>
      matchesQuery(worker, filters.query) &&
      (filters.maxDistanceKm === null || worker.distanceKm <= filters.maxDistanceKm) &&
      (!filters.verifiedOnly || worker.verified) &&
      (!filters.availableTodayOnly || worker.availableToday),
  ).sort((a, b) => a.distanceKm - b.distanceKm);
}

export async function fetchWorker(workerId: string): Promise<Worker> {
  await delay(SAMPLE_DELAY_MS);
  const worker = SAMPLE_WORKERS.find(item => item.id === workerId);
  if (!worker) {
    throw new Error(`Worker ${workerId} not found`);
  }
  return worker;
}

/** Saves the profile a worker fills in after picking the worker role. */
export async function saveWorkerProfile(
  userId: string,
  phone: string,
  profile: WorkerProfileValues,
): Promise<void> {
  if (!supabase) {
    await delay(SAMPLE_DELAY_MS);
    return;
  }
  const { error } = await supabase.from(WORKER_PROFILES_TABLE).upsert(
    {
      id: userId,
      phone,
      full_name: profile.fullName,
      skills: profile.skills,
      experience_years: profile.experienceYears,
      daily_rate: profile.dailyRate,
      work_radius_km: profile.workRadiusKm,
      address: profile.address,
      city: profile.city,
      pincode: profile.pincode,
      district: profile.district,
      state: profile.state,
    },
    { onConflict: 'id' },
  );
  if (error) {
    throw new Error(error.message);
  }
}

/** True when this user already saved a worker profile (returning workers skip signup). */
export async function hasWorkerProfile(userId: string): Promise<boolean> {
  if (!supabase) {
    return false;
  }
  const { count, error } = await supabase
    .from(WORKER_PROFILES_TABLE)
    .select('id', { count: 'exact', head: true })
    .eq('id', userId);
  return !error && (count ?? 0) > 0;
}
