import { LANGUAGES } from '@/i18n/languages';

import { filterLanguages } from '../utils/filterLanguages';

describe('filterLanguages', () => {
  it('matches English names without caring about case', () => {
    expect(filterLanguages(LANGUAGES, 'tam').map(language => language.code)).toEqual([
      'ta',
    ]);
  });

  it('matches names in their own script', () => {
    expect(filterLanguages(LANGUAGES, 'ગુજ').map(language => language.code)).toEqual([
      'gu',
    ]);
  });

  it('returns every language for an empty query', () => {
    expect(filterLanguages(LANGUAGES, '  ')).toHaveLength(LANGUAGES.length);
  });
});
