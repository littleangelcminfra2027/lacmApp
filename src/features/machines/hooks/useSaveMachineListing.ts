import { useMutation } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';
import { requirePhone, type AuthUser } from '@/types/user';

import { saveMachineListing } from '../api/machinesApi';
import type { MachineListingValues } from '../schemas/machineListingSchema';

/** Saves the machine, then marks signup done so the app moves to Home. */
export function useSaveMachineListing() {
  const markSignupComplete = useSessionStore(state => state.markSignupComplete);

  return useMutation({
    mutationFn: ({ user, listing }: { user: AuthUser; listing: MachineListingValues }) =>
      saveMachineListing(user.id, requirePhone(user), listing),
    onSuccess: () => markSignupComplete('machine_owner'),
  });
}
