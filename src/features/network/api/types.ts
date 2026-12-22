import type {
  CompanySector,
  IndianState,
  NeedKind,
  ProjectStage,
  RateUnit,
} from '../constants/network';

/** An office contact a company has chosen to share. Never a personal number. */
export interface OfficeContact {
  id: string;
  title: string;
  /** What to contact them about, e.g. "Vendors, rates and supply". */
  purpose: string;
  /** E.164 phone number. Sample data uses dummies that reach nobody. */
  phone: string;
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
