import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage';

interface AvailabilityState {
  /**
   * Whether each provider takes new work; the inbox header toggles it. Kept per
   * account, so a shared phone doesn't mark the next person as busy.
   */
  byUser: Record<string, boolean>;
  setAvailable: (userId: string, isAvailable: boolean) => void;
}

/**
 * Kept on the phone for now. Once customers search live providers this moves
 * to the provider's profile so search can hide people who are busy.
 */
export const useAvailabilityStore = create<AvailabilityState>()(
  persist(
    set => ({
      byUser: {},
      setAvailable: (userId, isAvailable) =>
        set(state => ({ byUser: { ...state.byUser, [userId]: isAvailable } })),
    }),
    // An older version saved one answer for the whole phone; it is ignored.
    { name: 'lacm.availability', version: 1, storage: persistStorage },
  ),
);
