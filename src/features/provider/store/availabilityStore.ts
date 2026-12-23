import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage';

interface AvailabilityState {
  /** Whether the provider takes new work; the inbox header toggles it. */
  isAvailable: boolean;
  setAvailable: (isAvailable: boolean) => void;
}

/**
 * Kept on the phone for now. Once customers search live providers this moves
 * to the provider's profile so search can hide people who are busy.
 */
export const useAvailabilityStore = create<AvailabilityState>()(
  persist(
    set => ({
      isAvailable: true,
      setAvailable: isAvailable => set({ isAvailable }),
    }),
    { name: 'lacm.availability', version: 1, storage: persistStorage },
  ),
);
