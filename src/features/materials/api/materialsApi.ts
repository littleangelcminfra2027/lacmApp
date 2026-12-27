import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { MaterialReceiptValues } from '../schemas/materialReceiptSchema';
import { createSampleReceipts, createSampleUsage } from './sampleMaterials';
import type { MaterialReceipt, MaterialUsage } from './types';

/**
 * Material received on and used at a site. In demo mode it lives in memory
 * for this app session, starting from the sample site. In live mode it is read
 * from and saved to Supabase. Use is recorded from the daily site report
 * (design screen 31); until that is built, live sites only add receipts.
 */

const RECEIPTS_TABLE = 'material_receipts';
const USAGE_TABLE = 'material_usage';
const DEMO_DELAY_MS = 250;

let demoReceipts: MaterialReceipt[] = [];
let demoUsage: MaterialUsage[] = [];

/** Puts the demo materials back to the samples. Used by tests and between users. */
export function resetDemoMaterials(): void {
  demoReceipts = createSampleReceipts();
  demoUsage = createSampleUsage();
}
resetDemoMaterials();

interface ReceiptRow {
  id: string;
  site_id: string;
  material: MaterialReceipt['material'];
  quantity: number;
  unit: MaterialReceipt['unit'];
  supplier: string;
  rate: number;
  total: number;
  received_by: string | null;
  date: string;
}

interface UsageRow {
  site_id: string;
  material: MaterialUsage['material'];
  quantity: number;
  unit: MaterialUsage['unit'];
  date: string;
}

/** Newest first. */
export async function fetchMaterialReceipts(siteId: string): Promise<MaterialReceipt[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return demoReceipts
      .filter(receipt => receipt.siteId === siteId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }
  const { data, error } = await supabase
    .from(RECEIPTS_TABLE)
    .select(
      'id, site_id, material, quantity, unit, supplier, rate, total, received_by, date',
    )
    .eq('site_id', siteId)
    .order('date', { ascending: false })
    .returns<ReceiptRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(row => ({
    id: row.id,
    siteId: row.site_id,
    material: row.material,
    quantity: row.quantity,
    unit: row.unit,
    supplier: row.supplier,
    rate: row.rate,
    total: row.total,
    receivedBy: row.received_by ?? '',
    date: row.date,
  }));
}

export async function fetchMaterialUsage(siteId: string): Promise<MaterialUsage[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return demoUsage.filter(used => used.siteId === siteId);
  }
  const { data, error } = await supabase
    .from(USAGE_TABLE)
    .select('site_id, material, quantity, unit, date')
    .eq('site_id', siteId)
    .returns<UsageRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(row => ({
    siteId: row.site_id,
    material: row.material,
    quantity: row.quantity,
    unit: row.unit,
    date: row.date,
  }));
}

export async function addMaterialReceipt(
  siteId: string,
  values: MaterialReceiptValues,
): Promise<void> {
  const total = Math.round(values.quantity * values.rate);
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoReceipts = [
      ...demoReceipts,
      { id: `mr-${Date.now()}`, siteId, total, ...values },
    ];
    return;
  }
  const { error } = await supabase.from(RECEIPTS_TABLE).insert({
    site_id: siteId,
    material: values.material,
    quantity: values.quantity,
    unit: values.unit,
    supplier: values.supplier,
    rate: values.rate,
    total,
    received_by: values.receivedBy || null,
    date: values.date,
  });
  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Saves what was used on one day, replacing anything saved for that day
 * before, so editing a daily report never counts the same use twice.
 */
export async function saveMaterialUsage(
  siteId: string,
  date: string,
  entries: readonly Omit<MaterialUsage, 'siteId' | 'date'>[],
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoUsage = [
      ...demoUsage.filter(used => !(used.siteId === siteId && used.date === date)),
      ...entries.map(entry => ({ ...entry, siteId, date })),
    ];
    return;
  }
  const { error: deleteError } = await supabase
    .from(USAGE_TABLE)
    .delete()
    .eq('site_id', siteId)
    .eq('date', date);
  if (deleteError) {
    throw new Error(deleteError.message);
  }
  if (entries.length === 0) {
    return;
  }
  const { error } = await supabase.from(USAGE_TABLE).insert(
    entries.map(entry => ({
      site_id: siteId,
      date,
      material: entry.material,
      quantity: entry.quantity,
      unit: entry.unit,
    })),
  );
  if (error) {
    throw new Error(error.message);
  }
}
