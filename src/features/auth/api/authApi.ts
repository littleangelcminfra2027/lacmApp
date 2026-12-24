import { DEMO_OTP } from '@/config/constants';
import { supabase } from '@/services/supabase/client';
import type { AuthUser, UserRole } from '@/types/user';
import { delay } from '@/utils/delay';
import { normalizeIndianMobile, toE164 } from '@/utils/phone';

import { AuthError } from './authErrors';

/**
 * Phone OTP sign-in, and work-email OTP sign-in for company officers. Uses
 * Supabase Auth when keys are set, otherwise a demo flow that accepts
 * DEMO_OTP so the screens can be tried without a backend. Screens never call
 * Supabase directly; they go through these functions.
 */

const DEMO_NETWORK_DELAY_MS = 600;
const PROFILES_TABLE = 'profiles';

function isRateLimit(status: number | undefined): boolean {
  return status === 429;
}

export async function sendOtp(phone: string): Promise<void> {
  if (!supabase) {
    await delay(DEMO_NETWORK_DELAY_MS);
    return;
  }
  const { error } = await supabase.auth.signInWithOtp({ phone: toE164(phone) });
  if (error) {
    throw new AuthError(
      isRateLimit(error.status) ? 'rate_limited' : 'send_failed',
      error.message,
    );
  }
}

export async function verifyOtp(phone: string, code: string): Promise<AuthUser> {
  const tenDigitPhone = normalizeIndianMobile(phone);

  if (!supabase) {
    await delay(DEMO_NETWORK_DELAY_MS);
    if (code !== DEMO_OTP) {
      throw new AuthError('invalid_otp');
    }
    return { id: `demo-${tenDigitPhone}`, phone: tenDigitPhone };
  }

  const { data, error } = await supabase.auth.verifyOtp({
    phone: toE164(phone),
    token: code,
    type: 'sms',
  });
  if (error || !data.user) {
    throw new AuthError(
      isRateLimit(error?.status) ? 'rate_limited' : 'invalid_otp',
      error?.message,
    );
  }
  return { id: data.user.id, phone: tenDigitPhone };
}

/** Sends a sign-in code to a company officer's work email (design 56). */
export async function sendEmailOtp(email: string): Promise<void> {
  if (!supabase) {
    await delay(DEMO_NETWORK_DELAY_MS);
    return;
  }
  // Officers are added by their company, so the code never creates a new user.
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false },
  });
  if (error) {
    throw new AuthError(
      isRateLimit(error.status) ? 'rate_limited' : 'send_failed',
      error.message,
    );
  }
}

export async function verifyEmailOtp(email: string, code: string): Promise<AuthUser> {
  if (!supabase) {
    await delay(DEMO_NETWORK_DELAY_MS);
    if (code !== DEMO_OTP) {
      throw new AuthError('invalid_otp');
    }
    return { id: `demo-officer-${email}`, phone: null, email };
  }
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token: code,
    type: 'email',
  });
  if (error || !data.user) {
    throw new AuthError(
      isRateLimit(error?.status) ? 'rate_limited' : 'invalid_otp',
      error?.message,
    );
  }
  return { id: data.user.id, phone: null, email };
}

/** The role saved on the user's profile, or `null` for a new user. */
export async function fetchSavedRole(userId: string): Promise<UserRole | null> {
  if (!supabase) {
    return null;
  }
  const { data, error } = await supabase
    .from(PROFILES_TABLE)
    .select('role')
    .eq('id', userId)
    .maybeSingle<{ role: UserRole | null }>();
  if (error) {
    // A missing profile is normal for a first sign-in; anything else we treat
    // the same way and let the user pick a role again.
    return null;
  }
  return data?.role ?? null;
}

export async function saveRole(user: AuthUser, role: UserRole): Promise<void> {
  if (!supabase || !user.phone) {
    // Officers get their role from their company, not from a saved profile.
    await delay(DEMO_NETWORK_DELAY_MS / 2);
    return;
  }
  const { error } = await supabase
    .from(PROFILES_TABLE)
    .upsert({ id: user.id, phone: user.phone, role }, { onConflict: 'id' });
  if (error) {
    throw new AuthError('save_failed', error.message);
  }
}

export async function signOut(): Promise<void> {
  if (supabase) {
    await supabase.auth.signOut();
  }
}
