import type { SearchFilters } from '../constants/filters';

/** How many filters are set, for the "Filters" chip badge. */
export function activeFilterCount(filters: SearchFilters): number {
  return [
    filters.maxDistanceKm !== null,
    filters.verifiedOnly,
    filters.availableTodayOnly,
    filters.skills.length > 0,
    filters.minRating !== null,
    filters.dailyRate !== null,
    filters.language !== null,
  ].filter(Boolean).length;
}
