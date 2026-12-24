import type { OfficerLevel, VendorSupply } from '@/features/network';
import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import { demoCompanyRegistration } from './companyAccountApi';
import type {
  CompanyAccount,
  CompanyDashboard,
  RegistrationStatus,
  VendorApplication,
  VendorDecision,
} from './types';

/**
 * The company's own dashboard (design 46): who is logged in, vendors waiting
 * for a decision and bills to approve. Projects and counts come from the
 * network, through the company the account is linked to.
 *
 * Demo mode treats a registered company as approved and links it to the
 * sample company, so the dashboard has projects to show.
 */

const DEMO_DELAY_MS = 250;
export const DEMO_LINKED_COMPANY_ID = 'co-1';
const DEMO_BILLS_TO_APPROVE_RUPEES = 24_000_000;

const SAMPLE_VENDOR_APPLICATIONS: readonly VendorApplication[] = [
  {
    id: 'va-1',
    businessName: 'Gurjar Earthmovers',
    baseLocation: 'Jaisalmer',
    supplies: ['machines'],
    fleet: { dumpers: 4, hydra: 2, campers: 0, excavators: 0 },
  },
  {
    id: 'va-2',
    businessName: 'Marwar Manpower Services',
    baseLocation: 'Jodhpur',
    supplies: ['manpower'],
    fleet: { dumpers: 0, hydra: 0, campers: 0, excavators: 0 },
  },
];

let demoDecisions: Record<string, VendorDecision> = {};

/** Forgets decisions made in demo mode. Used by tests. */
export function resetDemoCompanyDashboard(): void {
  demoDecisions = {};
}

interface RegistrationRow {
  name: string;
  status: RegistrationStatus;
  company_id: string | null;
  company_officers: { name: string; level: OfficerLevel; is_admin: boolean }[];
}

interface VendorRequestRow {
  id: string;
  business_name: string;
  base_location: string;
  supplies: VendorSupply[];
  fleet: VendorApplication['fleet'];
}

async function loadAccount(userId: string): Promise<CompanyAccount | null> {
  if (!supabase) {
    const registration = demoCompanyRegistration(userId);
    const admin = registration?.officers[0];
    if (!registration || !admin) {
      return null;
    }
    return {
      name: registration.companyName,
      status: 'approved',
      companyId: DEMO_LINKED_COMPANY_ID,
      officerName: admin.name,
      officerLevel: admin.level,
    };
  }
  const { data, error } = await supabase
    .from('company_registrations')
    .select('name, status, company_id, company_officers(name, level, is_admin)')
    .eq('owner_id', userId)
    .maybeSingle<RegistrationRow>();
  if (error) {
    throw new Error(error.message);
  }
  const admin = data?.company_officers.find(officer => officer.is_admin);
  if (!data || !admin) {
    return null;
  }
  return {
    name: data.name,
    status: data.status,
    companyId: data.company_id,
    officerName: admin.name,
    officerLevel: admin.level,
  };
}

async function loadVendorApplications(companyId: string): Promise<VendorApplication[]> {
  if (!supabase) {
    return SAMPLE_VENDOR_APPLICATIONS.filter(
      application => !demoDecisions[application.id],
    );
  }
  const { data, error } = await supabase
    .from('vendor_requests')
    .select('id, business_name, base_location, supplies, fleet')
    .eq('company_id', companyId)
    .eq('status', 'sent')
    .order('created_at', { ascending: false })
    .returns<VendorRequestRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(row => ({
    id: row.id,
    businessName: row.business_name,
    baseLocation: row.base_location,
    supplies: row.supplies,
    fleet: row.fleet,
  }));
}

/** The dashboard, or null when this user has no company account. */
export async function fetchCompanyDashboard(
  userId: string,
): Promise<CompanyDashboard | null> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
  }
  const account = await loadAccount(userId);
  if (!account) {
    return null;
  }
  return {
    account,
    vendorApplications: account.companyId
      ? await loadVendorApplications(account.companyId)
      : [],
    // Billing (design 49) isn't built yet, so live accounts have nothing to approve.
    billsToApproveRupees: supabase ? null : DEMO_BILLS_TO_APPROVE_RUPEES,
  };
}

/** Shortlists or declines a vendor; either way it leaves the waiting list. */
export async function decideVendorApplication(
  applicationId: string,
  decision: VendorDecision,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoDecisions = { ...demoDecisions, [applicationId]: decision };
    return;
  }
  const { error } = await supabase
    .from('vendor_requests')
    .update({ status: decision })
    .eq('id', applicationId);
  if (error) {
    throw new Error(error.message);
  }
}
