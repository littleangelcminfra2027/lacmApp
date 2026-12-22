export interface Language {
  code: LanguageCode;
  /** Name written in the language's own script, shown on the picker. */
  nativeName: string;
  /** English name, used for search and as a second line on the picker. */
  englishName: string;
}

export type LanguageCode = 'en' | 'hi' | 'bn' | 'mr' | 'te' | 'ta' | 'gu';

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

/** The languages the app ships with, in the order the picker shows them. */
export const LANGUAGES: readonly Language[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati' },
];

const LANGUAGE_BY_CODE = new Map(LANGUAGES.map(language => [language.code, language]));

export function getLanguage(code: LanguageCode): Language {
  return LANGUAGE_BY_CODE.get(code) ?? LANGUAGES[0]!;
}

export function isLanguageCode(value: string): value is LanguageCode {
  return LANGUAGE_BY_CODE.has(value as LanguageCode);
}

/** The phone's own language, if it is one we support. */
export function getDeviceLanguage(): LanguageCode | null {
  const locale = Intl.DateTimeFormat().resolvedOptions().locale;
  const base = locale.split('-')[0]?.toLowerCase() ?? '';
  return isLanguageCode(base) ? base : null;
}
