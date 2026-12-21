import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { LanguageCode } from '@/i18n/languages';
import { persistStorage } from '@/services/storage';

export type HomeMode = 'full' | 'simple';

interface PreferencesState {
  /** `null` until the user picks a language for the first time. */
  languageCode: LanguageCode | null;
  hasCompletedOnboarding: boolean;
  homeMode: HomeMode;
  setLanguageCode: (code: LanguageCode) => void;
  completeOnboarding: () => void;
  setHomeMode: (mode: HomeMode) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    set => ({
      languageCode: null,
      hasCompletedOnboarding: false,
      homeMode: 'full',
      setLanguageCode: languageCode => set({ languageCode }),
      completeOnboarding: () => set({ hasCompletedOnboarding: true }),
      setHomeMode: homeMode => set({ homeMode }),
    }),
    {
      name: 'lacm.preferences',
      version: 1,
      storage: persistStorage,
    },
  ),
);
