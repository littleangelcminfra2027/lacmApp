import { delay } from '@/utils/delay';

import { SAMPLE_WORKERS } from './sampleWorkers';
import type { Worker, WorkerSearchFilters } from './types';

/**
 * Worker listings. Sample data for now in both demo and live mode, because the
 * Supabase workers table doesn't exist yet. Only this file changes when it does.
 */

const SAMPLE_DELAY_MS = 300;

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
