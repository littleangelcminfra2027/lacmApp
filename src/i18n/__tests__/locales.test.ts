import { LANGUAGES } from '../languages';
import { resources } from '../resources';

type Tree = { [key: string]: string | Tree };

/** "a.b.c" -> value for every leaf string in a nested translation object. */
function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const entries = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      entries.set(path, value);
    } else {
      flatten(value, path).forEach((leaf, leafPath) => entries.set(leafPath, leaf));
    }
  }
  return entries;
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/{{\s*(\w+)\s*}}/g)].map(match => match[1] ?? '').sort();
}

const english = flatten(resources.en.translation as Tree);

describe.each(Object.entries(resources))('locale %s', (code, { translation }) => {
  const entries = flatten(translation as Tree);

  it('is one of the supported languages', () => {
    expect(LANGUAGES.some(language => language.code === code)).toBe(true);
  });

  it('only has keys that exist in English', () => {
    const unknown = [...entries.keys()].filter(key => !english.has(key));
    expect(unknown).toEqual([]);
  });

  it('translates every English key', () => {
    const missing = [...english.keys()].filter(key => !entries.has(key));
    expect(missing).toEqual([]);
  });

  it('keeps the same {{placeholders}} as English', () => {
    entries.forEach((text, key) => {
      expect({ key, placeholders: placeholders(text) }).toEqual({
        key,
        placeholders: placeholders(english.get(key) ?? ''),
      });
    });
  });

  it('has no empty strings', () => {
    const empty = [...entries.entries()]
      .filter(([, text]) => text.trim() === '')
      .map(([key]) => key);
    expect(empty).toEqual([]);
  });
});
