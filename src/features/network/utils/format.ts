const croreFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

/** 1450 -> "₹1,450 Cr" */
export function formatCrore(valueCrore: number): string {
  return `₹${croreFormatter.format(valueCrore)} Cr`;
}
