import type { JobTrade, PayType } from '../constants/trades';

export type JobStatus = 'open' | 'inProgress' | 'completed';

/** A worker who applied to a job, as shown on the job card. */
export interface JobApplicant {
  workerId: string;
  name: string;
  /** Key under `skills.*` in the translations. */
  skill: string;
  experienceYears: number;
  distanceKm: number;
  rating: number;
  dailyRate: number;
  /** E.164 phone number. Sample data uses dummies that reach nobody. */
  phone: string;
  /** ID checked, as on their worker profile. */
  verified: boolean;
  hired: boolean;
}

export interface Job {
  id: string;
  trade: JobTrade;
  description: string;
  siteLocation: string;
  /** ISO date, e.g. "2026-12-22". */
  startDate: string;
  workersNeeded: number;
  payType: PayType;
  budget: number;
  urgent: boolean;
  status: JobStatus;
  /** ISO timestamp. */
  postedAt: string;
  applicants: JobApplicant[];
}
