import { useMutation } from '@tanstack/react-query';

import { findOfficerAccount } from '@/features/companyAccount';
import { useSessionStore } from '@/store/sessionStore';
import type { AuthUser, UserRole } from '@/types/user';

import {
  fetchSavedRole,
  saveRole,
  sendEmailOtp,
  sendOtp,
  signOut,
  verifyEmailOtp,
  verifyOtp,
} from '../api/authApi';
import { AuthError } from '../api/authErrors';
import { hasFinishedSignup } from '../api/signupProfiles';

export function useSendOtp() {
  return useMutation({
    mutationFn: (phone: string) => sendOtp(phone),
  });
}

/**
 * Verifies the code, then signs the user in locally. Returning users who already
 * picked a role go straight to Home; new users see the role screen.
 */
export function useVerifyOtp() {
  const setUser = useSessionStore(state => state.setUser);
  const setRole = useSessionStore(state => state.setRole);
  const markSignupComplete = useSessionStore(state => state.markSignupComplete);

  return useMutation({
    mutationFn: async ({ phone, code }: { phone: string; code: string }) => {
      const user = await verifyOtp(phone, code);
      const role = await fetchSavedRole(user.id);
      const signupFinished = role ? await hasFinishedSignup(role, user.id) : false;
      return { user, role, signupFinished };
    },
    onSuccess: ({ user, role, signupFinished }) => {
      if (role) {
        setRole(role);
        if (signupFinished) {
          markSignupComplete(role);
        }
      }
      setUser(user);
    },
  });
}

export function useSendEmailOtp() {
  return useMutation({
    mutationFn: (email: string) => sendEmailOtp(email),
  });
}

/**
 * Signs a company officer in with the code sent to their work email
 * (design 56). Only emails a company has added get in; anyone else is
 * signed out again with a message.
 */
export function useVerifyOfficerOtp() {
  const setUser = useSessionStore(state => state.setUser);
  const setRole = useSessionStore(state => state.setRole);

  return useMutation({
    mutationFn: async ({ email, code }: { email: string; code: string }) => {
      const user = await verifyEmailOtp(email, code);
      const account = await findOfficerAccount(email);
      if (!account) {
        await signOut();
        throw new AuthError('not_an_officer');
      }
      return user;
    },
    onSuccess: user => {
      setRole('company_officer');
      setUser(user);
    },
  });
}

export function useSaveRole() {
  const setRole = useSessionStore(state => state.setRole);

  return useMutation({
    mutationFn: ({ user, role }: { user: AuthUser; role: UserRole }) =>
      saveRole(user, role),
    onSuccess: (_, { role }) => setRole(role),
  });
}

export function useSignOut() {
  const clearSession = useSessionStore(state => state.clearSession);

  return useMutation({
    mutationFn: signOut,
    // Clear local state even if the network call fails, so the user is never stuck.
    onSettled: clearSession,
  });
}
