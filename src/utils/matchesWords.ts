/** True when every word typed is found somewhere in `texts`. Nothing typed matches nothing. */
export function matchesWords(query: string, texts: readonly string[]): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const haystack = texts.join(' ').toLowerCase();
  return words.length > 0 && words.every(word => haystack.includes(word));
}
