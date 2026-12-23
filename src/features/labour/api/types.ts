import type { AttendanceMark, PaymentMethod, SiteWorkerSkill } from '../constants/labour';

/** Someone working on a site and paid by the day. */
export interface SiteWorker {
  id: string;
  siteId: string;
  name: string;
  skill: SiteWorkerSkill;
  dailyRate: number;
  /** E.164 phone number, or null when not known. */
  phone: string | null;
}

export interface AttendanceEntry {
  workerId: string;
  /** ISO date. */
  date: string;
  mark: AttendanceMark;
}

/** Money paid to a worker ahead of payday; taken off that week's wages. */
export interface Advance {
  id: string;
  siteId: string;
  workerId: string;
  amount: number;
  /** ISO date. */
  date: string;
  method: PaymentMethod;
  note: string;
}
