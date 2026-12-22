import { useMutation } from '@tanstack/react-query';

import { hasWorkerProfile } from '@/features/workers';
import { useSessionStore } from '@/store/sessionStore';
import type { AuthUser, UserRole } from '@/types/user';

import { fetchSavedRole, saveRole, sendOtp, signOut, verifyOtp } from '../api/authApi';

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
  const setWorkerProfileComplete = useSessionStore(
    state => state.setWorkerProfileComplete,
  );

  return useMutation({
    mutationFn: async ({ phone, code }: { phone: string; code: string }) => {
      const user = await verifyOtp(phone, code);
      const role = await fetchSavedRole(user.id);
      const workerProfileSaved = role === 'worker' && (await hasWorkerProfile(user.id));
      return { user, role, workerProfileSaved };
    },
    onSuccess: ({ user, role, workerProfileSaved }) => {
      if (role) {
        setRole(role);
      }
      setWorkerProfileComplete(workerProfileSaved);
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
