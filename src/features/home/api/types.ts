export interface WorkerSummary {
  id: string;
  name: string;
  skills: string[];
  rating: number;
  distanceKm: number;
  dailyRate: number;
  verified: boolean;
}

export type RateUnit = 'hour' | 'day' | 'trip';

export interface MachineSummary {
  id: string;
  title: string;
  ownerName: string;
  area: string;
  rate: number;
  rateUnit: RateUnit;
  distanceKm: number;
  availableToday: boolean;
}

export interface SupplierSummary {
  id: string;
  name: string;
  /** E.164 phone number; sample data uses dummies that reach nobody. */
  phone: string;
  products: string[];
  rating: number;
  distanceKm: number;
}

export interface LiveRequirement {
  id: string;
  title: string;
  siteName: string;
  postedMinutesAgo: number;
}

export interface HomeFeed {
  liveRequirements: LiveRequirement[];
  workers: WorkerSummary[];
  machines: MachineSummary[];
  suppliers: SupplierSummary[];
}
