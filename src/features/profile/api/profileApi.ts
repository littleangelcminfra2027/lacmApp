import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

/** The details a user can edit about themselves (design 59). */
export interface MyProfile {
  name: string;
  area: string;
  email: string;
}

export const EMPTY_PROFILE: MyProfile = { name: '', area: '', email: '' };

const DEMO_DELAY_MS = 150;

let demoProfiles: Record<string, MyProfile> = {};

/** Forgets the demo profiles. Used by tests. */
export function resetDemoProfiles(): void {
  demoProfiles = {};
}

interface ProfileRow {
  full_name: string | null;
  area: string | null;
  email: string | null;
}

export async function fetchMyProfile(userId: string): Promise<MyProfile> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return demoProfiles[userId] ?? EMPTY_PROFILE;
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('full_name, area, email')
    .eq('id', userId)
    .maybeSingle<ProfileRow>();
  if (error) {
    throw new Error(error.message);
  }
  return {
    name: data?.full_name ?? '',
    area: data?.area ?? '',
    email: data?.email ?? '',
  };
}

export async function updateMyProfile(userId: string, profile: MyProfile): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoProfiles = { ...demoProfiles, [userId]: profile };
    return;
  }
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: profile.name,
      area: profile.area,
      email: profile.email || null,
    })
    .eq('id', userId);
  if (error) {
    throw new Error(error.message);
  }
}
