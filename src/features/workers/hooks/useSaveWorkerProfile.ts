import { useMutation } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';
import type { AuthUser } from '@/types/user';

import { saveWorkerProfile } from '../api/workersApi';
import type { WorkerProfileValues } from '../schemas/workerProfileSchema';

/** Saves the worker profile, then marks signup done so the app moves to Home. */
export function useSaveWorkerProfile() {
  const setWorkerProfileComplete = useSessionStore(
    state => state.setWorkerProfileComplete,
  );

  return useMutation({
    mutationFn: ({ user, profile }: { user: AuthUser; profile: WorkerProfileValues }) =>
      saveWorkerProfile(user.id, user.phone, profile),
    onSuccess: () => setWorkerProfileComplete(true),
  });
}
