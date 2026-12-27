/** "42" or "1,450.5" typed as crore -> a number; anything else -> NaN. */
export function parseCrore(text: string): number {
  const value = Number(text.replace(/,/g, ''));
  return Number.isFinite(value) && value > 0 ? value : Number.NaN;
}
