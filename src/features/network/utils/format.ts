const croreFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

/** 1450 -> "₹1,450 Cr", 6.5 -> "₹6.5 Cr" */
export function formatCrore(valueCrore: number): string {
  return `₹${croreFormatter.format(valueCrore)} Cr`;
}
