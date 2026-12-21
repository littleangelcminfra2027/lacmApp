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
