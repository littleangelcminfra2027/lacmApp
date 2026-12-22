import { useCallback } from 'react';

import {
  changeAppLanguage,
  DEFAULT_LANGUAGE,
  getLanguage,
  type LanguageCode,
} from '@/i18n';
import { usePreferencesStore } from '@/store/preferencesStore';

/** The current app language and a function to switch it everywhere at once. */
export function useAppLanguage() {
  const storedCode = usePreferencesStore(state => state.languageCode);
  const setLanguageCode = usePreferencesStore(state => state.setLanguageCode);
  const languageCode = storedCode ?? DEFAULT_LANGUAGE;

  const setLanguage = useCallback(
    (code: LanguageCode) => {
      setLanguageCode(code);
      void changeAppLanguage(code);
    },
    [setLanguageCode],
  );

  return { languageCode, language: getLanguage(languageCode), setLanguage };
}
