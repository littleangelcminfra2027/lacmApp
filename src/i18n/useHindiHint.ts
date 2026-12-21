import type { ParseKeys } from 'i18next';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * The designs show a Hindi line under key English headings so people who don't
 * read English can still follow. This returns that Hindi text while the app is
 * in English, and `null` in every other language.
 */
export function useHindiHint() {
  const { i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';

  return useCallback(
    (key: ParseKeys): string | null => (isEnglish ? i18n.getFixedT('hi')(key) : null),
    [i18n, isEnglish],
  );
}
