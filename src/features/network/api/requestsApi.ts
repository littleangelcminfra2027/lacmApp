import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type {
  MeetingRequest,
  TenderApplication,
  VendorRequest,
  WorkApplication,
} from './requestTypes';

/**
 * What a user sends to a company: a work application (design 40), an offer for
 * a tender (41), a vendor request (45) or a meeting request (64). Each goes straight to the company.
 * Demo mode keeps them in memory so tests can check what was sent.
 */

const DEMO_DELAY_MS = 250;

let demoApplications: WorkApplication[] = [];
let demoTenderApplications: TenderApplication[] = [];
let demoVendorRequests: VendorRequest[] = [];
let demoMeetingRequests: MeetingRequest[] = [];

/** Clears what was sent in demo mode. Used by tests. */
export function resetDemoCompanyRequests(): void {
  demoApplications = [];
  demoTenderApplications = [];
  demoVendorRequests = [];
  demoMeetingRequests = [];
}

/** What was sent in demo mode, oldest first. Used by tests. */
export function demoCompanyRequests() {
  return {
    applications: demoApplications,
    tenderApplications: demoTenderApplications,
    vendorRequests: demoVendorRequests,
    meetingRequests: demoMeetingRequests,
  };
}

async function insert(table: string, row: Record<string, unknown>): Promise<void> {
  if (!supabase) {
    return;
  }
  const { error } = await supabase.from(table).insert(row);
  if (error) {
    throw new Error(error.message);
  }
}

export async function submitWorkApplication(
  userId: string,
  application: WorkApplication,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoApplications = [...demoApplications, application];
    return;
  }
  await insert('work_applications', {
    applicant_id: userId,
    project_id: application.projectId,
    role: application.role,
    lines: application.lines,
    available_from: application.availableFrom,
  });
}

export async function submitTenderApplication(
  userId: string,
  application: TenderApplication,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoTenderApplications = [...demoTenderApplications, application];
    return;
  }
  await insert('tender_applications', {
    applicant_id: userId,
    tender_id: application.tenderId,
    price_crore: application.priceCrore,
    available_from: application.availableFrom,
  });
}

export async function submitVendorRequest(
  userId: string,
  request: VendorRequest,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoVendorRequests = [...demoVendorRequests, request];
    return;
  }
  await insert('vendor_requests', {
    vendor_id: userId,
    company_id: request.companyId,
    supplies: request.supplies,
    fleet: request.fleet,
    business_name: request.businessName,
    base_location: request.baseLocation,
    work_areas: request.workAreas,
  });
}

export async function submitMeetingRequest(
  userId: string,
  request: MeetingRequest,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoMeetingRequests = [...demoMeetingRequests, request];
    return;
  }
  await insert('meeting_requests', {
    requester_id: userId,
    company_id: request.companyId,
    contact_id: request.contactId,
    project_id: request.projectId ?? null,
    topic: request.topic,
    mode: request.mode,
    date: request.date,
    hour: request.hour,
    message: request.message || null,
  });
}
