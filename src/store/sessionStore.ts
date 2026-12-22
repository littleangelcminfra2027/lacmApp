import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage';
import type { AuthUser, UserRole } from '@/types/user';

interface SessionState {
  user: AuthUser | null;
  role: UserRole | null;
  /** True once a worker has saved their profile (design screen 8). */
  workerProfileComplete: boolean;
  setUser: (user: AuthUser) => void;
  setRole: (role: UserRole) => void;
  setWorkerProfileComplete: (complete: boolean) => void;
  clearSession: () => void;
}

/**
 * Who is signed in and which role they picked. In live mode Supabase keeps the
 * real auth session; this store mirrors the parts the UI needs.
 */
export const useSessionStore = create<SessionState>()(
  persist(
    set => ({
      user: null,
      role: null,
      workerProfileComplete: false,
      setUser: user => set({ user }),
      setRole: role => set({ role }),
      setWorkerProfileComplete: workerProfileComplete => set({ workerProfileComplete }),
      clearSession: () => set({ user: null, role: null, workerProfileComplete: false }),
    }),
    {
      name: 'lacm.session',
      version: 1,
      storage: persistStorage,
    },
  ),
);
