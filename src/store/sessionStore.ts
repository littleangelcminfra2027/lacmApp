import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage';
import type { AuthUser, UserRole } from '@/types/user';

interface SessionState {
  user: AuthUser | null;
  role: UserRole | null;
  setUser: (user: AuthUser) => void;
  setRole: (role: UserRole) => void;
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
      setUser: user => set({ user }),
      setRole: role => set({ role }),
      clearSession: () => set({ user: null, role: null }),
    }),
    {
      name: 'lacm.session',
      version: 1,
      storage: persistStorage,
    },
  ),
);
