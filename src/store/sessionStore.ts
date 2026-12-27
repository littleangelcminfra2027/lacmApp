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
  /** Goes back to the role screen, e.g. after picking the wrong role. */
  clearRole: () => void;
  markSignupComplete: (role: UserRole) => void;
  /** Opens a role's signup form again, when what it saved can't be found. */
  reopenSignup: (role: UserRole) => void;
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
      clearRole: () => set({ role: null }),
      markSignupComplete: role =>
        set(state =>
          state.completedSignups.includes(role)
            ? state
            : { completedSignups: [...state.completedSignups, role] },
        ),
      reopenSignup: role =>
        set(state => ({
          completedSignups: state.completedSignups.filter(item => item !== role),
        })),
      clearSession: () => set({ user: null, role: null, completedSignups: [] }),
    }),
    {
      name: 'lacm.session',
      version: 1,
      storage: persistStorage,
    },
  ),
);
