import type { OfficerLevel, VendorSupply } from '@/features/network';
import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import { demoCompanyRegistration, demoOfficerRegistration } from './companyAccountApi';
import type {
  CompanyAccount,
  CompanyDashboard,
  RegistrationStatus,
  VendorApplication,
  VendorDecision,
} from './types';

/**
 * The company's own dashboard (design 46): who is logged in and vendors
 * waiting for a decision. Projects come from the network and bills from
 * contracts, through the company the account is linked to.
 *
 * Demo mode treats a registered company as approved and links it to the
 * sample company, so the dashboard has projects to show.
 */

const DEMO_DELAY_MS = 250;
export const DEMO_LINKED_COMPANY_ID = 'co-1';

/** An officer of the sample company who can log in by work email in demo mode. */
const SAMPLE_OFFICER_EMAIL = 'rohit.agarwal@suryaveer.example';
const SAMPLE_OFFICER_ACCOUNT: CompanyAccount = {
  name: 'Suryaveer Renewables Pvt Ltd',
  status: 'approved',
  companyId: DEMO_LINKED_COMPANY_ID,
  officerName: 'Rohit Agarwal',
  officerLevel: 'procurementHead',
};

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

interface OfficerRow {
  name: string;
  level: OfficerLevel;
  company_registrations: {
    name: string;
    status: RegistrationStatus;
    company_id: string | null;
  } | null;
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
    const registration = await demoCompanyRegistration(userId);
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

/**
 * The account of a company officer who logs in with their work email
 * (design 56), or null when no company has added that email.
 */
export async function findOfficerAccount(email: string): Promise<CompanyAccount | null> {
  if (!supabase) {
    if (email === SAMPLE_OFFICER_EMAIL) {
      return SAMPLE_OFFICER_ACCOUNT;
    }
    const found = await demoOfficerRegistration(email);
    return found
      ? {
          name: found.registration.companyName,
          status: 'approved',
          companyId: DEMO_LINKED_COMPANY_ID,
          officerName: found.officer.name,
          officerLevel: found.officer.level,
        }
      : null;
  }
  const { data, error } = await supabase
    .from('company_officers')
    .select('name, level, company_registrations(name, status, company_id)')
    .eq('email', email)
    .maybeSingle<OfficerRow>();
  if (error) {
    throw new Error(error.message);
  }
  const registration = data?.company_registrations;
  if (!data || !registration) {
    return null;
  }
  return {
    name: registration.name,
    status: registration.status,
    companyId: registration.company_id,
    officerName: data.name,
    officerLevel: data.level,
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

/**
 * The dashboard, or null when this user has no company account. The person
 * who registered the company is found by their user id; officers by the
 * work email they logged in with.
 */
export async function fetchCompanyDashboard(user: {
  id: string;
  email?: string;
}): Promise<CompanyDashboard | null> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
  }
  const account = user.email
    ? await findOfficerAccount(user.email)
    : await loadAccount(user.id);
  if (!account) {
    return null;
  }
  return {
    account,
    vendorApplications: account.companyId
      ? await loadVendorApplications(account.companyId)
      : [],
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
