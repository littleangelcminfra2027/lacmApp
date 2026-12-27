import { useEffect, useState } from 'react';

import { useAuthSessionSync } from '@/features/auth';
import { useStoresHydrated } from '@/hooks/useStoresHydrated';
import { changeAppLanguage } from '@/i18n';
import { usePreferencesStore } from '@/store/preferencesStore';

import { useUserDataCleanup } from './useUserDataCleanup';

/**
 * Everything the app needs before showing the first screen: saved settings
 * loaded from disk and the saved language applied. Returns true when ready.
 */
export function useAppBootstrap(): boolean {
  const storesHydrated = useStoresHydrated();
  const [languageReady, setLanguageReady] = useState(false);

  useAuthSessionSync();
  useUserDataCleanup();

  useEffect(() => {
    if (!storesHydrated) {
      return;
    }
    const savedLanguage = usePreferencesStore.getState().languageCode;
    if (savedLanguage) {
      void changeAppLanguage(savedLanguage).finally(() => setLanguageReady(true));
    } else {
      setLanguageReady(true);
    }
  }, [storesHydrated]);

  return storesHydrated && languageReady;
}
