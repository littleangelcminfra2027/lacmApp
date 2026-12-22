const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** 1100 -> "₹1,100" using Indian digit grouping. */
export function formatRupees(amount: number): string {
  return rupeeFormatter.format(amount);
}

/** 2.14 -> "2.1 km" */
export function formatDistanceKm(km: number): string {
  return `${km.toFixed(1)} km`;
}

/** "Ramesh Kumawat" -> "RK" */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');
}

/** 9 -> "9 AM" in the user's language. */
export function formatHour(hour: number, locale: string): string {
  return new Date(2000, 0, 1, hour).toLocaleTimeString(locale, { hour: 'numeric' });
}

/** Short day name for a Date#getDay() value (0 = Sunday), e.g. "Mon". */
export function formatWeekday(day: number, locale: string): string {
  // 2 January 2000 was a Sunday.
  return new Date(2000, 0, 2 + day).toLocaleDateString(locale, { weekday: 'short' });
}
