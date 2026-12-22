import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage';
import type { AuthUser, UserRole } from '@/types/user';

interface SessionState {
  user: AuthUser | null;
  role: UserRole | null;
  /** Roles whose signup form this user has finished (worker, machine owner, supplier). */
  completedSignups: UserRole[];
  setUser: (user: AuthUser) => void;
  setRole: (role: UserRole) => void;
  markSignupComplete: (role: UserRole) => void;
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
      completedSignups: [],
      setUser: user => set({ user }),
      setRole: role => set({ role }),
      markSignupComplete: role =>
        set(state =>
          state.completedSignups.includes(role)
            ? state
            : { completedSignups: [...state.completedSignups, role] },
        ),
      clearSession: () => set({ user: null, role: null, completedSignups: [] }),
    }),
    {
      name: 'lacm.session',
      version: 1,
      storage: persistStorage,
    },
  ),
);
