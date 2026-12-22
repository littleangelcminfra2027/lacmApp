import type { FleetItem, OfficerLevel, VendorSupply } from '@/features/network';

export type RegistrationStatus = 'review' | 'approved' | 'rejected';

/** The signed-in company account, as the dashboard header shows it (design 46). */
export interface CompanyAccount {
  name: string;
  status: RegistrationStatus;
  /** The company in the network that LACM linked the account to on approval. */
  companyId: string | null;
  /** The officer who is logged in. */
  officerName: string;
  officerLevel: OfficerLevel;
}

/** A vendor asking to work with the company, waiting for a decision. */
export interface VendorApplication {
  id: string;
  businessName: string;
  baseLocation: string;
  supplies: VendorSupply[];
  fleet: Record<FleetItem, number>;
}

export type VendorDecision = 'shortlisted' | 'declined';

export interface CompanyDashboard {
  account: CompanyAccount;
  /** Applications still waiting for a decision, newest first. */
  vendorApplications: VendorApplication[];
  /** Total of vendor bills waiting for approval; null until billing is built. */
  billsToApproveRupees: number | null;
}
