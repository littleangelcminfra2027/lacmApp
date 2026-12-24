import type { WorkerSearchFilters } from '@/features/workers';

/** Distances offered on the filters screen (design 54); null means any distance. */
export const DISTANCE_OPTIONS_KM = [5, 10, 25, null] as const;

/** The quick "Within 10 km" chip on the search screen. */
export const NEARBY_DISTANCE_KM = 10;

/** Lowest rating options; null means any rating. */
export const RATING_OPTIONS = [null, 3, 4, 4.5] as const;

/** The daily rate slider's range and step, in rupees. */
export const DAILY_RATE_BOUNDS = { min: 300, max: 2000 } as const;
export const DAILY_RATE_STEP = 50;

/** Search filters without the typed words; the words live on the search screen. */
export type SearchFilters = Omit<WorkerSearchFilters, 'query'>;

export const NO_FILTERS: SearchFilters = {
  maxDistanceKm: null,
  verifiedOnly: false,
  availableTodayOnly: false,
  skills: [],
  minRating: null,
  dailyRate: null,
  language: null,
};
