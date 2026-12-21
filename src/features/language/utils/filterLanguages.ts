import {
  getDeviceLanguage,
  LANGUAGES,
  type Language,
  type LanguageCode,
} from '@/i18n/languages';

/** Matches the query against both the native and the English name. */
export function filterLanguages(
  languages: readonly Language[],
  query: string,
): Language[] {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return [...languages];
  }
  return languages.filter(
    language =>
      language.englishName.toLowerCase().includes(needle) ||
      language.nativeName.toLowerCase().includes(needle),
  );
}

/** English, Hindi and the phone's own language if it is a different one. */
export function getSuggestedLanguageCodes(): LanguageCode[] {
  const suggested: LanguageCode[] = ['en', 'hi'];
  const device = getDeviceLanguage();
  if (device && !suggested.includes(device)) {
    suggested.push(device);
  }
  return suggested;
}

export function splitSuggested(codes: readonly LanguageCode[]) {
  return {
    suggested: LANGUAGES.filter(language => codes.includes(language.code)),
    others: LANGUAGES.filter(language => !codes.includes(language.code)),
  };
}
