import { create } from 'zustand';

import { NO_FILTERS, type SearchFilters } from '../constants/filters';

interface SearchFiltersState {
  filters: SearchFilters;
  setFilters: (filters: SearchFilters) => void;
  clearFilters: () => void;
}

/**
 * Worker search filters, shared by the search screen and the filters screen.
 * Kept for the session only: a new day starts with a fresh search.
 */
export const useSearchFiltersStore = create<SearchFiltersState>(set => ({
  filters: NO_FILTERS,
  setFilters: filters => set({ filters }),
  clearFilters: () => set({ filters: NO_FILTERS }),
}));
