import type { LanguageCode } from '@/i18n/languages';

export interface WorkerReview {
  id: string;
  authorName: string;
  area: string;
  dateLabel: string;
  rating: number;
  text: string;
}

export type DayStatus = 'free' | 'busy' | 'off';

export interface WorkerAvailabilityDay {
  /** ISO date, e.g. "2026-12-22". */
  date: string;
  status: DayStatus;
}

/** Star ratings a review can give. */
export type ReviewStars = 1 | 2 | 3 | 4 | 5;

export interface Worker {
  id: string;
  name: string;
  skills: string[];
  area: string;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  /** How many reviews gave each number of stars; adds up to `reviewCount`. */
  ratingCounts: Record<ReviewStars, number>;
  experienceYears: number;
  dailyRate: number;
  workRadiusKm: number;
  /** E.164 phone number, e.g. +919829041234. */
  phone: string;
  verified: boolean;
  topRated: boolean;
  availableToday: boolean;
  /** Languages the worker speaks. */
  languages: LanguageCode[];
  pastWork: string[];
  availability: WorkerAvailabilityDay[];
  reviews: WorkerReview[];
}

export interface WorkerSearchFilters {
  query: string;
  maxDistanceKm: number | null;
  verifiedOnly: boolean;
  availableTodayOnly: boolean;
  /** Any of these skills; empty means any skill. */
  skills: string[];
  minRating: number | null;
  /** Daily rate range in rupees; null means any rate. */
  dailyRate: { min: number; max: number } | null;
  /** Only workers who speak this language. */
  language: LanguageCode | null;
}
