import type {
  CompanySector,
  IndianState,
  NeedKind,
  OfficerLevel,
  ProjectStage,
  RateUnit,
  TenderType,
} from '../constants/network';

/** An office contact a company has chosen to share. Never a personal number. */
export interface OfficeContact {
  id: string;
  /** A person's name, when they chose to share it; office contacts have none. */
  name?: string;
  title: string;
  /** What to contact them about, e.g. "Vendors, rates and supply". */
  purpose: string;
  /** E.164 phone number. Sample data uses dummies that reach nobody. */
  phone: string;
}

/** A named company officer who chose to be listed in the directory (design 42). */
export interface Officer extends OfficeContact {
  name: string;
  level: OfficerLevel;
  state: IndianState;
  /** The project they look after, if any. */
  projectName?: string;
}

export interface Company {
  id: string;
  name: string;
  sector: CompanySector;
  headOffice: string;
  state: IndianState;
  statesCount: number;
  verified: boolean;
  vendorCount: number;
  contacts: OfficeContact[];
  officers: Officer[];
}

/** A company as listed, with counts worked out from its projects. */
export interface CompanySummary extends Company {
  projectCount: number;
  openNeedCount: number;
  /** For search: a company can be found by one of its projects. */
  projectNames: string[];
}

/** Something a project needs now, e.g. "Dumpers, 10 wheel" × 10. */
export interface ProjectNeed {
  id: string;
  kind: NeedKind;
  title: string;
  /** e.g. "With driver · 3 months". */
  detail: string;
  quantity: number;
  /** How an applicant should quote for it. */
  rateUnit: RateUnit;
  /** ISO timestamp when the need was posted. */
  postedAt: string;
}

export interface ProjectDocument {
  id: string;
  name: string;
  /** e.g. "Updated 12 Dec · 1.2 MB". */
  detail: string;
  /** Download link; missing until documents are uploaded for real. */
  url?: string;
}

export interface Project {
  id: string;
  companyId: string;
  companyName: string;
  name: string;
  sector: CompanySector;
  /** e.g. "300 MW" or "62 km, 4 lane". */
  capacity: string;
  city: string;
  state: IndianState;
  /** Project value in crore rupees. */
  valueCrore: number;
  stage: ProjectStage;
  /** ISO dates of the first and last month. */
  startsOn: string;
  endsOn: string;
  /** Work done, 0 to 100. */
  progress: number;
  /** Distance from the user, when known. Live mode leaves it out until location is used. */
  distanceKm: number | null;
  needs: ProjectNeed[];
  documents: ProjectDocument[];
  contacts: OfficeContact[];
}

export interface CompanyFilters {
  sector: CompanySector | null;
}

export interface ProjectFilters {
  state: IndianState | null;
  sector: CompanySector | null;
}

/** An open tender, work order or subcontract on a project (design 41). */
export interface Tender {
  id: string;
  projectId: string;
  companyName: string;
  type: TenderType;
  title: string;
  city: string;
  valueCrore: number;
  /** ISO date bids close. */
  lastDate: string;
  /** BOQ download link; missing until documents are stored for real. */
  boqUrl?: string;
}

/** An open need with its project, as listed on "Live requirements" (design 43). */
export interface LiveRequirement {
  need: ProjectNeed;
  project: Project;
}

/** What raises a live requirement alert (design 66). */
export interface AlertSettings {
  kinds: NeedKind[];
  distanceKm: number | null;
  channels: Record<'app' | 'whatsapp' | 'sms', boolean>;
}
