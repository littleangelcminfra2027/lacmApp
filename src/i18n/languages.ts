export interface Language {
  code: LanguageCode;
  /** Name written in the language's own script, shown on the picker. */
  nativeName: string;
  /** English name, used for search and as a second line on the picker. */
  englishName: string;
  /** Right-to-left scripts (Perso-Arabic). */
  rtl?: boolean;
}

export type LanguageCode =
  | 'en'
  | 'hi'
  | 'as'
  | 'bn'
  | 'brx'
  | 'doi'
  | 'gu'
  | 'kn'
  | 'ks'
  | 'kok'
  | 'mai'
  | 'ml'
  | 'mni'
  | 'mr'
  | 'ne'
  | 'or'
  | 'pa'
  | 'sa'
  | 'sat'
  | 'sd'
  | 'ta'
  | 'te'
  | 'ur';

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

/** English and Hindi first, then the 21 other scheduled languages A to Z. */
export const LANGUAGES: readonly Language[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali' },
  { code: 'brx', nativeName: 'बड़ो', englishName: 'Bodo' },
  { code: 'doi', nativeName: 'डोगरी', englishName: 'Dogri' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada' },
  { code: 'ks', nativeName: 'کٲشُر', englishName: 'Kashmiri', rtl: true },
  { code: 'kok', nativeName: 'कोंकणी', englishName: 'Konkani' },
  { code: 'mai', nativeName: 'मैथिली', englishName: 'Maithili' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam' },
  { code: 'mni', nativeName: 'ꯃꯤꯇꯩꯂꯣꯟ', englishName: 'Manipuri' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi' },
  { code: 'ne', nativeName: 'नेपाली', englishName: 'Nepali' },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi' },
  { code: 'sa', nativeName: 'संस्कृतम्', englishName: 'Sanskrit' },
  { code: 'sat', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', englishName: 'Santali' },
  { code: 'sd', nativeName: 'سنڌي', englishName: 'Sindhi', rtl: true },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', rtl: true },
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
