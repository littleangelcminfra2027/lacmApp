/**
 * Calendar dates are kept as ISO "YYYY-MM-DD" strings in the device's local
 * time, so a start date never shifts by a day across time zones.
 */

/** Local date -> "2026-12-22". */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** "2026-12-22" -> local midnight on that day. */
export function parseIsoDate(isoDate: string): Date {
  const [year = 0, month = 1, day = 1] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** The next `count` days starting today, as ISO dates. */
export function upcomingIsoDates(count: number, from: Date = new Date()): string[] {
  return Array.from({ length: count }, (_, offset) => {
    const day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
    return toIsoDate(day);
  });
}

/** Whole days from `from` to `isoDate`: 0 today, 1 tomorrow, -1 yesterday. */
export function daysFromToday(isoDate: string, from: Date = new Date()): number {
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  return Math.round((parseIsoDate(isoDate).getTime() - today.getTime()) / MS_PER_DAY);
}

/** "2026-12-22" -> "Tue, 22 Dec" in the user's language. */
export function formatShortDate(isoDate: string, locale: string): string {
  return parseIsoDate(isoDate).toLocaleDateString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}
