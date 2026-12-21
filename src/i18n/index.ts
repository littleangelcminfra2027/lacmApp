import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { DEFAULT_LANGUAGE, getLanguage, type LanguageCode } from './languages';
import { resources } from './resources';

void i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: {
    // React already escapes text, so i18next doesn't need to.
    escapeValue: false,
  },
  returnNull: false,
  initAsync: false,
});

export function changeAppLanguage(code: LanguageCode): Promise<unknown> {
  return i18n.changeLanguage(code);
}

export function isRtlLanguage(code: LanguageCode): boolean {
  return getLanguage(code).rtl === true;
}

export * from './languages';
export default i18n;
