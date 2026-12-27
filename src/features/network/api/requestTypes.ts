import type {
  ApplicantRole,
  FleetItem,
  MeetingHour,
  MeetingMode,
  MeetingTopic,
  VendorSupply,
} from '../constants/network';

/** One line of a work application: how many of a need, at what rate. */
export interface ApplicationLine {
  needId: string;
  quantity: number;
  rate: number;
}

export interface WorkApplication {
  projectId: string;
  role: ApplicantRole;
  lines: ApplicationLine[];
  /** ISO date. */
  availableFrom: string;
}

/** A contractor's offer for one tender, work order or subcontract. */
export interface TenderApplication {
  tenderId: string;
  /** What they would do the work for, in crore rupees. */
  priceCrore: number;
  /** ISO date. */
  availableFrom: string;
}

export interface VendorRequest {
  companyId: string;
  supplies: VendorSupply[];
  fleet: Record<FleetItem, number>;
  businessName: string;
  baseLocation: string;
  workAreas: string;
}

export interface MeetingRequest {
  companyId: string;
  /** The office contact the meeting is with. */
  contactId: string;
  projectId?: string;
  topic: MeetingTopic;
  mode: MeetingMode;
  /** ISO date and hour asked for. */
  date: string;
  hour: MeetingHour;
  message: string;
}
