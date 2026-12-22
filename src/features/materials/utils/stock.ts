import { DEFAULT_UNITS, LOW_STOCK_AT, SITE_MATERIALS } from '../constants/materials';
import type { MaterialReceipt, MaterialStock, MaterialUsage } from '../api/types';

/** Rounds away float noise such as 0.7999999 tonne. */
function tidy(quantity: number): number {
  return Math.round(quantity * 100) / 100;
}

/**
 * What is left of each material on site: received minus used, per unit.
 * Only materials that were ever received are listed, in the usual order.
 */
export function stockLeft(
  receipts: readonly MaterialReceipt[],
  usage: readonly MaterialUsage[],
): MaterialStock[] {
  const totals = new Map<string, MaterialStock>();
  const keyOf = (item: { material: string; unit: string }) =>
    `${item.material}|${item.unit}`;

  receipts.forEach(receipt => {
    const key = keyOf(receipt);
    const current = totals.get(key);
    totals.set(key, {
      material: receipt.material,
      unit: receipt.unit,
      left: (current?.left ?? 0) + receipt.quantity,
      low: false,
    });
  });
  usage.forEach(used => {
    const current = totals.get(keyOf(used));
    if (current) {
      current.left -= used.quantity;
    }
  });

  return [...totals.values()]
    .map(stock => {
      const left = Math.max(0, tidy(stock.left));
      const inUsualUnit = stock.unit === DEFAULT_UNITS[stock.material];
      return { ...stock, left, low: inUsualUnit && left < LOW_STOCK_AT[stock.material] };
    })
    .sort(
      (a, b) => SITE_MATERIALS.indexOf(a.material) - SITE_MATERIALS.indexOf(b.material),
    );
}

/** "0.8", "46", "3,200": quantities the way a site register writes them. */
export function formatQuantity(quantity: number, locale = 'en-IN'): string {
  return quantity.toLocaleString(locale, { maximumFractionDigits: 2 });
}
