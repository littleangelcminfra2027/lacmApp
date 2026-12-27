import { AsyncStorage } from '@/services/storage';
import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { CompanySignupValues } from '../schemas/companySignupSchema';

/**
 * Company registration (designs 44, 58 and 77). LACM checks the documents
 * before the company goes live, so a new registration waits for review.
 *
 * Demo mode keeps registrations on the phone. The session remembers that the
 * company signed up, so the registration has to survive a restart as well.
 */

const REGISTRATIONS_TABLE = 'company_registrations';
const OFFICERS_TABLE = 'company_officers';
const DEMO_DELAY_MS = 300;

/** Demo registrations by the id of the user who sent them. */
type DemoRegistrations = Record<string, CompanySignupValues>;

const DEMO_STORAGE_KEY = 'lacm.demoCompanyRegistrations';

async function loadDemoRegistrations(): Promise<DemoRegistrations> {
  const saved = await AsyncStorage.getItem(DEMO_STORAGE_KEY);
  return saved ? (JSON.parse(saved) as DemoRegistrations) : {};
}

/** Forgets demo registrations. Used by tests. */
export async function resetDemoCompanyRegistrations(): Promise<void> {
  await AsyncStorage.removeItem(DEMO_STORAGE_KEY);
}

/** The demo registration that lists this officer email, with the officer. */
export async function demoOfficerRegistration(email: string) {
  for (const registration of Object.values(await loadDemoRegistrations())) {
    const officer = registration.officers.find(item => item.email === email);
    if (officer) {
      return { registration, officer };
    }
  }
  return undefined;
}

/** The registration this user sent in demo mode, if any. */
export async function demoCompanyRegistration(
  userId: string,
): Promise<CompanySignupValues | undefined> {
  return (await loadDemoRegistrations())[userId];
}

export async function saveCompanyRegistration(
  userId: string,
  phone: string,
  values: CompanySignupValues,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    const registrations = { ...(await loadDemoRegistrations()), [userId]: values };
    await AsyncStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(registrations));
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
    return (await demoCompanyRegistration(userId)) !== undefined;
  }
  const { count, error } = await supabase
    .from(REGISTRATIONS_TABLE)
    .select('id', { count: 'exact', head: true })
    .eq('owner_id', userId);
  return !error && (count ?? 0) > 0;
}
