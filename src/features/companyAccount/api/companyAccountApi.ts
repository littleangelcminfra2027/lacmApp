import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { CompanySignupValues } from '../schemas/companySignupSchema';

/**
 * Company registration (designs 44, 58 and 77). LACM checks the documents
 * before the company goes live, so a new registration waits for review.
 */

const REGISTRATIONS_TABLE = 'company_registrations';
const OFFICERS_TABLE = 'company_officers';
const DEMO_DELAY_MS = 300;

let demoRegistrations: Record<string, CompanySignupValues> = {};

/** Forgets demo registrations. Used by tests. */
export function resetDemoCompanyRegistrations(): void {
  demoRegistrations = {};
}

/** The demo registration that lists this officer email, with the officer. */
export function demoOfficerRegistration(email: string) {
  for (const registration of Object.values(demoRegistrations)) {
    const officer = registration.officers.find(item => item.email === email);
    if (officer) {
      return { registration, officer };
    }
  }
  return undefined;
}

/** The registration sent in demo mode, if any. Used by tests. */
export function demoCompanyRegistration(userId: string): CompanySignupValues | undefined {
  return demoRegistrations[userId];
}

export async function saveCompanyRegistration(
  userId: string,
  phone: string,
  values: CompanySignupValues,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoRegistrations = { ...demoRegistrations, [userId]: values };
    return;
  }
  const { data, error } = await supabase
    .from(REGISTRATIONS_TABLE)
    .insert({
      owner_id: userId,
      phone,
      name: values.companyName,
      company_type: values.companyType,
      gstin: values.gstin,
      head_office: values.headOffice,
      sectors: values.sectors,
      states: values.states,
    })
    .select('id')
    .single<{ id: string }>();
  if (error) {
    throw new Error(error.message);
  }
  const { error: officersError } = await supabase.from(OFFICERS_TABLE).insert(
    values.officers.map((officer, index) => ({
      registration_id: data.id,
      name: officer.name,
      level: officer.level,
      email: officer.email,
      listed: officer.listed,
      is_admin: index === 0,
    })),
  );
  if (officersError) {
    throw new Error(officersError.message);
  }
}

/** True when this user has already registered a company. */
export async function hasCompanyRegistration(userId: string): Promise<boolean> {
  if (!supabase) {
    return demoRegistrations[userId] !== undefined;
  }
  const { count, error } = await supabase
    .from(REGISTRATIONS_TABLE)
    .select('id', { count: 'exact', head: true })
    .eq('owner_id', userId);
  return !error && (count ?? 0) > 0;
}
